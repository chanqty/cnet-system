import { NextRequest, NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { authenticateEmployee, isManagementRole } from '@/lib/server/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const identity = await authenticateEmployee(request);
    if (!identity) return NextResponse.json({ error: 'Sign in with an active employee account to publish jobs.' }, { status: 401 });
    if (!isManagementRole(identity.employee.role)) {
      return NextResponse.json({ error: 'Only Admin, Owner, HR, or Office Staff can publish Open Raise jobs.' }, { status: 403 });
    }

    const body = await request.json();
    const jobReference = String(body.jobReference || '').trim();
    const clientName = String(body.clientName || '').trim();
    const address = String(body.address || '').trim();
    const problemDetails = String(body.problemDetails || '').trim();
    const maxSlots = Number(body.maxSlots);
    if (!jobReference || !clientName || !address || !problemDetails || !Number.isInteger(maxSlots) || maxSlots < 1 || maxSlots > 20) {
      return NextResponse.json({ error: 'Enter valid job details and a technician limit from 1 to 20.' }, { status: 400 });
    }

    const { data: insertedJob, error: insertError } = await identity.admin
      .from('open_raise_jobs')
      .insert([{
        job_reference: jobReference,
        client_name: clientName,
        client_phone: String(body.clientPhone || '').trim() || null,
        address,
        problem_details: problemDetails,
        priority: String(body.priority || 'NORMAL').toUpperCase(),
        status: 'AVAILABLE',
        max_slots: maxSlots,
        claims: []
      }])
      .select('id, job_reference')
      .single();
    let job = insertedJob;
    if (insertError?.code === '23505') {
      const { data: existingJob, error: lookupError } = await identity.admin
        .from('open_raise_jobs')
        .select('id, job_reference, client_name, client_phone, address, problem_details, priority, max_slots, status')
        .eq('job_reference', jobReference)
        .maybeSingle();
      if (lookupError) throw lookupError;
      const matchesRequest = existingJob
        && existingJob.client_name === clientName
        && (existingJob.client_phone || '') === (String(body.clientPhone || '').trim() || '')
        && (existingJob.address || '') === address
        && (existingJob.problem_details || '') === problemDetails
        && existingJob.priority === String(body.priority || 'NORMAL').toUpperCase()
        && Number(existingJob.max_slots) === maxSlots;
      if (!matchesRequest) {
        return NextResponse.json({ error: 'That job reference already exists. Change the details or generate a new job reference.' }, { status: 409 });
      }
      job = existingJob;
    } else if (insertError) {
      console.error('Open Raise insert failed:', insertError.message);
      return NextResponse.json({ error: insertError.code === '23505' ? 'That job reference already exists. Please publish again.' : 'The job was not saved. Please try again.' }, { status: 400 });
    }
    if (!job) return NextResponse.json({ error: 'The job was not saved. Please try again.' }, { status: 500 });

    const eventKey = `open-raise:${job.id}`;
    const { data: notifications, error: notificationError } = await identity.admin
      .from('app_notifications')
      .select('id, recipient_user_id, title, message, data')
      .eq('event_key', eventKey);
    if (notificationError) {
      console.error('Open Raise notification lookup failed:', notificationError.message);
      return NextResponse.json({
        saved: true,
        warning: 'The job was saved, but notification records could not be loaded. Check the Supabase migration and server logs.',
        pushAccepted: 0
      }, { status: 201 });
    }

    const recipientIds = Array.from(new Set((notifications || []).map((notification) => notification.recipient_user_id)));
    if (!recipientIds.length) {
      return NextResponse.json({
        saved: true,
        eligibleTechnicians: 0,
        pushAccepted: 0,
        warning: 'The job was saved, but no active technician account is linked for notifications.'
      }, { status: 201 });
    }

    const { data: subscriptions, error: subscriptionsError } = await identity.admin
      .from('push_subscriptions')
      .select('id, user_id, endpoint, subscription, sound_enabled, vibration_enabled')
      .in('user_id', recipientIds)
      .eq('enabled', true);
    if (subscriptionsError) {
      console.error('Push subscription lookup failed:', subscriptionsError.message);
      return NextResponse.json({ saved: true, eligibleTechnicians: recipientIds.length, pushAccepted: 0, warning: 'In-app notifications were saved, but device subscriptions could not be loaded.' }, { status: 201 });
    }
    if (!subscriptions?.length) {
      return NextResponse.json({
        saved: true,
        eligibleTechnicians: recipientIds.length,
        pushAccepted: 0,
        warning: 'In-app notifications were saved, but no eligible technician has an enabled push device registered.'
      }, { status: 201 });
    }

    const { data: priorAccepted, error: priorAcceptedError } = await identity.admin
      .from('push_delivery_logs')
      .select('subscription_id')
      .eq('event_key', eventKey)
      .eq('status', 'accepted');
    if (priorAcceptedError) {
      console.error('Unable to check prior push attempts:', priorAcceptedError.message);
      return NextResponse.json({ saved: true, eligibleTechnicians: recipientIds.length, pushAccepted: 0, warning: 'In-app notifications were saved, but prior delivery attempts could not be checked safely.' }, { status: 201 });
    }
    const alreadyAcceptedIds = new Set((priorAccepted || []).map((item) => item.subscription_id));

    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT || 'mailto:admin@cnet.com';
    const vapidConfigured = Boolean(publicKey && privateKey);
    if (vapidConfigured) webpush.setVapidDetails(subject, publicKey!, privateKey!);

    let pushAccepted = 0;
    let pushFailed = 0;
    for (const notification of notifications || []) {
      const userSubscriptions = (subscriptions || []).filter((subscription) => subscription.user_id === notification.recipient_user_id);
      for (const subscription of userSubscriptions) {
        if (alreadyAcceptedIds.has(subscription.id)) continue;
        let status: 'accepted' | 'failed' | 'expired' = 'failed';
        let httpStatus: number | null = null;
        let errorMessage: string | null = null;
        if (!vapidConfigured) {
          errorMessage = 'VAPID keys are not configured on the server.';
        } else {
          try {
            const result = await webpush.sendNotification(
              subscription.subscription as webpush.PushSubscription,
              JSON.stringify({
                title: notification.title,
                body: [
                  notification.message,
                  `Job Reference: ${notification.data?.jobReference || job.job_reference}`,
                  `Client: ${notification.data?.clientName || 'Not provided'}`,
                  `Location: ${notification.data?.location || 'Not provided'}`,
                  `Priority: ${notification.data?.priority || 'NORMAL'}`,
                  'Tap to view and accept this repair job.'
                ].join('\n'),
                data: notification.data,
                notificationId: notification.id,
                url: notification.data?.url,
                tag: notification.data?.jobId,
                soundEnabled: subscription.sound_enabled,
                vibrationEnabled: subscription.vibration_enabled
              }),
              { TTL: 60 * 60, urgency: 'high' }
            );
            status = 'accepted';
            httpStatus = result.statusCode;
            pushAccepted += 1;
          } catch (error) {
            const pushError = error as { statusCode?: number; message?: string };
            httpStatus = pushError.statusCode || null;
            status = httpStatus === 404 || httpStatus === 410 ? 'expired' : 'failed';
            errorMessage = pushError.message || 'Push service request failed.';
          }
        }
        if (status !== 'accepted') pushFailed += 1;

        const { error: logError } = await identity.admin.from('push_delivery_logs').insert([{
          notification_id: notification.id,
          subscription_id: subscription.id,
          event_key: eventKey,
          status,
          http_status: httpStatus,
          error_message: errorMessage
        }]);
        if (logError) console.error('Unable to record push delivery result:', logError.message);

        if (status === 'expired') {
          const { error: deleteError } = await identity.admin.from('push_subscriptions').delete().eq('id', subscription.id);
          if (deleteError) console.error('Unable to remove expired push subscription:', deleteError.message);
        }
      }
    }

    return NextResponse.json({
      saved: true,
      eligibleTechnicians: recipientIds.length,
      pushAccepted,
      pushFailed,
      warning: !vapidConfigured ? 'Push delivery is not configured. In-app notifications are saved; set VAPID secrets to enable phone alerts.' : undefined
    }, { status: 201 });
  } catch (error) {
    console.error('Open Raise publish failed:', error);
    return NextResponse.json({ error: 'Unable to publish the Open Raise job because of a server configuration or database error.' }, { status: 500 });
  }
}
