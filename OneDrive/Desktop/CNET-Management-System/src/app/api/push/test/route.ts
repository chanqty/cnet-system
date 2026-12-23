import { NextRequest, NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { authenticateEmployee } from '@/lib/server/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const identity = await authenticateEmployee(request);
    if (!identity) return NextResponse.json({ error: 'Sign in with an active employee account.' }, { status: 401 });

    const { data: subscriptions, error } = await identity.admin
      .from('push_subscriptions')
      .select('id, endpoint, subscription, sound_enabled, vibration_enabled')
      .eq('user_id', identity.user.id)
      .eq('enabled', true);
    if (error) throw error;

    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!publicKey || !privateKey) {
      return NextResponse.json({ error: 'VAPID private and public keys are not configured on the server.' }, { status: 503 });
    }
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@cnet.com', publicKey, privateKey);

    let accepted = 0;
    for (const subscription of subscriptions || []) {
      const eventKey = `test:${crypto.randomUUID()}`;
      let status: 'accepted' | 'failed' | 'expired' = 'failed';
      let httpStatus: number | null = null;
      let errorMessage: string | null = null;
      try {
        const result = await webpush.sendNotification(
          subscription.subscription as webpush.PushSubscription,
          JSON.stringify({
            title: 'C-NET Test Notification',
            body: 'Push alerts are connected on this device.',
            url: '/',
            soundEnabled: subscription.sound_enabled,
            vibrationEnabled: subscription.vibration_enabled
          }),
          { TTL: 60 * 60, urgency: 'normal' }
        );
        status = 'accepted';
        httpStatus = result.statusCode;
        accepted += 1;
      } catch (sendError) {
        const pushError = sendError as { statusCode?: number; message?: string };
        httpStatus = pushError.statusCode || null;
        status = httpStatus === 404 || httpStatus === 410 ? 'expired' : 'failed';
        errorMessage = pushError.message || 'Push service request failed.';
      }

      const { error: logError } = await identity.admin.from('push_delivery_logs').insert([{
        subscription_id: subscription.id,
        event_key: eventKey,
        status,
        http_status: httpStatus,
        error_message: errorMessage
      }]);
      if (logError) console.error('Unable to record test push result:', logError.message);

      if (status === 'expired') {
        const { error: deleteError } = await identity.admin.from('push_subscriptions').delete().eq('id', subscription.id);
        if (deleteError) console.error('Unable to remove expired push subscription:', deleteError.message);
      }
    }

    return NextResponse.json({ accepted, attempted: subscriptions?.length || 0 });
  } catch (error) {
    console.error('Push test failed:', error);
    return NextResponse.json({ error: 'Unable to send a push test. Check server configuration and delivery logs.' }, { status: 500 });
  }
}
