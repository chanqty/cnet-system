import { NextRequest, NextResponse } from 'next/server';
import { authenticateEmployee } from '@/lib/server/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const identity = await authenticateEmployee(request);
    if (!identity) return NextResponse.json({ error: 'Sign in with an active employee account.' }, { status: 401 });
    if (!['ADMIN', 'OWNER'].includes(identity.employee.role)) {
      return NextResponse.json({ error: 'Only Admin or Owner can view push monitoring.' }, { status: 403 });
    }

    const { data: technicians, error: technicianError } = await identity.admin
      .from('employees')
      .select('auth_user_id')
      .eq('role', 'TECHNICIAN')
      .eq('is_active', true)
      .not('auth_user_id', 'is', null);
    if (technicianError) throw technicianError;
    const technicianIds = Array.from(new Set((technicians || []).map((technician) => technician.auth_user_id)));

    const [allSubs, technicianSubs, accepted, failed, expired, lastAttempt, errors] = await Promise.all([
      identity.admin.from('push_subscriptions').select('id', { count: 'exact', head: true }),
      technicianIds.length
        ? identity.admin.from('push_subscriptions').select('id', { count: 'exact', head: true }).in('user_id', technicianIds)
        : Promise.resolve({ count: 0, error: null }),
      identity.admin.from('push_delivery_logs').select('id', { count: 'exact', head: true }).eq('status', 'accepted'),
      identity.admin.from('push_delivery_logs').select('id', { count: 'exact', head: true }).eq('status', 'failed'),
      identity.admin.from('push_delivery_logs').select('id', { count: 'exact', head: true }).eq('status', 'expired'),
      identity.admin.from('push_delivery_logs').select('attempted_at').order('attempted_at', { ascending: false }).limit(1).maybeSingle(),
      identity.admin.from('push_delivery_logs').select('id, event_key, status, http_status, error_message, attempted_at').in('status', ['failed', 'expired']).order('attempted_at', { ascending: false }).limit(20)
    ]);

    const queryErrors = [allSubs.error, technicianSubs.error, accepted.error, failed.error, expired.error, lastAttempt.error, errors.error].filter(Boolean);
    if (queryErrors.length) throw queryErrors[0];
    return NextResponse.json({
      totalSubscriptions: allSubs.count || 0,
      technicianDevices: technicianSubs.count || 0,
      pushAccepted: accepted.count || 0,
      pushFailed: failed.count || 0,
      expiredSubscriptions: expired.count || 0,
      lastAttemptAt: lastAttempt.data?.attempted_at || null,
      recentErrors: errors.data || [],
      vapidConfigured: Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY)
    });
  } catch (error) {
    console.error('Push monitoring query failed:', error);
    return NextResponse.json({ error: 'Unable to load push monitoring. Check server configuration and database logs.' }, { status: 500 });
  }
}
