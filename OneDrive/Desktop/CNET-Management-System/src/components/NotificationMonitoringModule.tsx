'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Activity, AlertCircle, BellRing, CheckCircle2, Loader2, RefreshCw, Smartphone } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface MonitoringData {
  totalSubscriptions: number;
  technicianDevices: number;
  pushAccepted: number;
  pushFailed: number;
  expiredSubscriptions: number;
  lastAttemptAt: string | null;
  vapidConfigured: boolean;
  recentErrors: Array<{
    id: string;
    event_key: string;
    status: string;
    http_status: number | null;
    error_message: string | null;
    attempted_at: string;
  }>;
}

export const NotificationMonitoringModule: React.FC = () => {
  const [data, setData] = useState<MonitoringData | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [retryingEvent, setRetryingEvent] = useState('');

  const load = useCallback(async () => {
    setBusy(true);
    setError('');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setError('Sign in again to view push delivery monitoring.');
      setBusy(false);
      return;
    }
    const response = await fetch('/api/push/monitoring', { headers: { Authorization: `Bearer ${session.access_token}` } });
    const result = await response.json();
    if (!response.ok) setError(result.error || 'Unable to load monitoring.');
    else setData(result);
    setBusy(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const sendTest = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setError('Sign in again before sending a test notification.');
      setBusy(false);
      return;
    }
    const response = await fetch('/api/push/test', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    const result = await response.json();
    if (!response.ok) setError(result.error || 'Test push failed.');
    else setMessage(`Push service accepted ${result.accepted} of ${result.attempted} test request(s) for this account.`);
    await load();
    setBusy(false);
  };

  const retryDelivery = async (eventKey: string) => {
    setRetryingEvent(eventKey);
    setError('');
    setMessage('');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setError('Sign in again before retrying push delivery.');
      setRetryingEvent('');
      return;
    }
    const response = await fetch('/api/push/retry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ eventKey })
    });
    const result = await response.json();
    if (!response.ok) setError(result.error || 'Unable to retry push delivery.');
    else setMessage(`Retry complete: ${result.accepted} accepted, ${result.failed || 0} failed, ${result.attempted} attempted.`);
    await load();
    setRetryingEvent('');
  };

  const metrics = [
    { label: 'All registered devices', value: data?.totalSubscriptions ?? '—', icon: Smartphone, color: 'text-blue-700 bg-blue-50' },
    { label: 'Technician devices', value: data?.technicianDevices ?? '—', icon: BellRing, color: 'text-amber-700 bg-amber-50' },
    { label: 'Push requests accepted', value: data?.pushAccepted ?? '—', icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Failed / expired requests', value: `${data?.pushFailed ?? '—'} / ${data?.expiredSubscriptions ?? '—'}`, icon: AlertCircle, color: 'text-rose-700 bg-rose-50' }
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <section className="flex flex-col justify-between gap-4 rounded-3xl bg-slate-950 p-6 text-white shadow-xl sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">Delivery diagnostics</p>
          <h2 className="mt-1 text-2xl font-black sm:text-3xl">Push Notifications</h2>
          <p className="mt-2 text-sm text-slate-300">Push requests are tracked as accepted by the push service, not confirmed as displayed by the phone.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-bold text-white hover:bg-white/10 disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />Refresh</button>
          <button type="button" onClick={() => void sendTest()} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-50"><BellRing className="h-4 w-4" />Test my device</button>
        </div>
      </section>

      {message && <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{message}</div>}
      {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800"><AlertCircle className="mr-2 inline h-4 w-4" />{error}</div>}
      {data && <div className={`rounded-2xl border p-4 text-sm font-semibold ${data.vapidConfigured ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
        VAPID server configuration: {data.vapidConfigured ? 'Ready' : 'Missing — configure NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in Vercel before expecting phone push alerts.'}
        <span className="ml-2 font-normal">Last attempt: {data.lastAttemptAt ? new Date(data.lastAttemptAt).toLocaleString() : 'No attempts recorded'}</span>
      </div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return <div key={metric.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`inline-flex rounded-xl p-2.5 ${metric.color}`}><Icon className="h-5 w-5" /></div>
            <p className="mt-4 text-2xl font-black text-slate-900">{metric.value}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">{metric.label}</p>
          </div>;
        })}
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5">
          <Activity className="h-5 w-5 text-blue-700" />
          <div><h3 className="font-extrabold text-slate-900">Recent errors and expired devices</h3><p className="text-xs text-slate-500">Most recent 20 failed/expired requests</p></div>
        </div>
        {busy && !data ? <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>
          : !data?.recentErrors.length ? <p className="p-8 text-center text-sm text-slate-500">No delivery errors recorded.</p>
            : <div className="divide-y divide-slate-100">{data.recentErrors.map((item) => <div key={item.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div><p className="text-sm font-bold text-slate-800">{item.error_message || `Push request ${item.status}`}</p><p className="mt-1 font-mono text-xs text-slate-500">{item.event_key} · HTTP {item.http_status ?? 'n/a'}</p></div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-slate-400">{new Date(item.attempted_at).toLocaleString()}</p>
                {item.event_key.startsWith('open-raise:') && <button type="button" onClick={() => void retryDelivery(item.event_key)} disabled={Boolean(retryingEvent)} className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-bold text-blue-800 disabled:opacity-50">{retryingEvent === item.event_key ? 'Retrying…' : 'Retry failed devices'}</button>}
              </div>
            </div>)}</div>}
      </section>
    </div>
  );
};
