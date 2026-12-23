import { NextRequest, NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { authenticateEmployee } from '@/lib/server/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const identity = await authenticateEmployee(request);
    if (!identity) return NextResponse.json({ error: 'Sign in with an active employee account.' }, { status: 401 });
    if (!['ADMIN', 'OWNER'].includes(identity.employee.role)) {
      return NextResponse.json({ error: 'Only Admin or Owner can retry push delivery.' }, { status: 403 });
    }

    const { eventKey } = await request.json();
    if (typeof eventKey !== 'string' || !eventKey.startsWith('open-raise:')) {
      return NextResponse.json({ error: 'A valid Open Raise event is required.' }, { status: 400 });
    }
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!publicKey || !privateKey) return NextResponse.json({ error: 'VAPID private and public keys are not configured on the server.' }, { status: 503 });
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@cnet.com', publicKey, privateKey);

    const { data: notifications, error: notificationError } = await identity.admin
      .from('app_notifications')
      .select('id, recipient_user_id, title, message, data')
      .eq('event_key', eventKey);
    if (notificationError) throw notificationError;
    const { data: priorLogs, error: priorLogsError } = await identity.admin
      .from('push_delivery_logs')
      .select('subscription_id, status')
      .eq('event_key', eventKey);
    if (priorLogsError) throw priorLogsError;

    const acceptedIds = new Set((priorLogs || []).filter((log) => log.status === 'accepted').map((log) => log.subscription_id));
    const failedIds = Array.from(new Set((priorLogs || [])
      .filter((log) => log.status === 'failed' && log.subscription_id && !acceptedIds.has(log.subscription_id))
      .map((log) => log.subscription_id)));
    if (!failedIds.length) return NextResponse.json({ accepted: 0, attempted: 0, message: 'No retryable failed devices remain for this event.' });

    const { data: subscriptions, error: subscriptionError } = await identity.admin
      .from('push_subscriptions')
      .select('id, user_id, subscription, sound_enabled, vibration_enabled')
      .in('id', failedIds)
      .eq('enabled', true);
    if (subscriptionError) throw subscriptionError;
    let accepted = 0;
    let failed = 0;

    for (const subscription of subscriptions || []) {
      const notification = (notifications || []).find((item) => item.recipient_user_id === subscription.user_id);
      if (!notification) continue;
      let status: 'accepted' | 'failed' | 'expired' = 'failed';
      let httpStatus: number | null = null;
      let errorMessage: string | null = null;
      try {
        const result = await webpush.sendNotification(
          subscription.subscription as webpush.PushSubscription,
          JSON.stringify({
            title: notification.title,
            body: [
              notification.message,
              `Job Reference: ${notification.data?.jobReference || ''}`,
              `Client: ${notification.data?.clientName || 'Not provided'}`,
              `Location: ${notification.data?.location || 'Not provided'}`,
              `Priority: ${notification.data?.priority || 'NORMAL'}`,
              'Tap to view and accept this repair job.'
            ].join('\n'),
            data: notification.data,
            url: notification.data?.url,
            tag: notification.data?.jobId,
            soundEnabled: subscription.sound_enabled,
            vibrationEnabled: subscription.vibration_enabled
          }),
          { TTL: 60 * 60, urgency: 'high' }
        );
        status = 'accepted';
        httpStatus = result.statusCode;
        accepted += 1;
      } catch (sendError) {
        const pushError = sendError as { statusCode?: number; message?: string };
        httpStatus = pushError.statusCode || null;
        status = httpStatus === 404 || httpStatus === 410 ? 'expired' : 'failed';
        errorMessage = pushError.message || 'Push service request failed.';
        failed += 1;
      }

      const { error: logError } = await identity.admin.from('push_delivery_logs').insert([{
        notification_id: notification.id,
        subscription_id: subscription.id,
        event_key: eventKey,
        status,
        http_status: httpStatus,
        error_message: errorMessage
      }]);
      if (logError) console.error('Unable to record retried push result:', logError.message);
      if (status === 'expired') {
        const { error: deleteError } = await identity.admin.from('push_subscriptions').delete().eq('id', subscription.id);
        if (deleteError) console.error('Unable to remove expired push subscription:', deleteError.message);
      }
    }

    return NextResponse.json({ accepted, failed, attempted: subscriptions?.length || 0 });
  } catch (error) {
    console.error('Push retry failed:', error);
    return NextResponse.json({ error: 'Unable to retry push delivery. Check server configuration and delivery logs.' }, { status: 500 });
  }
}
