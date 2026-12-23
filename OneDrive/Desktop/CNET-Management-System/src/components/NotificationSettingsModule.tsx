'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BellRing, CheckCircle2, Loader2, Smartphone, Trash2, Wifi, WifiOff } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';

interface DeviceSubscription {
  id: string;
  endpoint: string;
  enabled: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  created_at: string;
  user_agent: string | null;
}

const decodeVapidKey = (key: string) => {
  const padding = '='.repeat((4 - key.length % 4) % 4);
  const base64 = (key + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
};

export const NotificationSettingsModule: React.FC = () => {
  const { currentUser } = useApp();
  const [devices, setDevices] = useState<DeviceSubscription[]>([]);
  const [permission, setPermission] = useState('Checking');
  const [online, setOnline] = useState(true);
  const [pushSupported, setPushSupported] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const loadDevices = useCallback(async () => {
    if (!currentUser?.authUserId) return;
    const { data, error: loadError } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, enabled, sound_enabled, vibration_enabled, created_at, user_agent')
      .eq('user_id', currentUser.authUserId)
      .order('created_at', { ascending: false });
    if (loadError) {
      setError(loadError.message);
      return;
    }
    setDevices(data || []);
    setError('');
  }, [currentUser?.authUserId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    setPushSupported(supported);
    setPermission(supported ? Notification.permission : 'Unsupported');
    setOnline(navigator.onLine);
    const setOnlineState = () => setOnline(navigator.onLine);
    window.addEventListener('online', setOnlineState);
    window.addEventListener('offline', setOnlineState);
    void loadDevices();
    return () => {
      window.removeEventListener('online', setOnlineState);
      window.removeEventListener('offline', setOnlineState);
    };
  }, [loadDevices, pushSupported]);

  const saveDevicePreferences = async (device: DeviceSubscription, changes: Partial<DeviceSubscription>) => {
    const { error: updateError } = await supabase
      .from('push_subscriptions')
      .update(changes)
      .eq('id', device.id)
      .eq('user_id', currentUser?.authUserId);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await loadDevices();
  };

  const enablePush = async () => {
    if (!currentUser?.authUserId) {
      setError('Your account is not linked to Supabase Auth. Ask an administrator to link it.');
      return;
    }
    if (!pushSupported || !vapidKey) {
      setError('This browser or deployment is missing Web Push support or the public VAPID key.');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== 'granted') {
        setError('Notification permission was not granted. Enable notifications in your browser or phone settings, then try again.');
        return;
      }
      const registration = await navigator.serviceWorker.register('/sw.js');
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeVapidKey(vapidKey)
      });
      const { error: saveError } = await supabase.from('push_subscriptions').upsert([{
        user_id: currentUser.authUserId,
        endpoint: subscription.endpoint,
        subscription: subscription.toJSON(),
        enabled: true,
        user_agent: navigator.userAgent
      }], { onConflict: 'endpoint' });
      if (saveError) throw saveError;
      await loadDevices();
      setMessage('This device is registered for repair-job alerts.');
    } catch (subscriptionError) {
      setError(subscriptionError instanceof Error ? subscriptionError.message : 'Unable to register this device for push alerts.');
    } finally {
      setBusy(false);
    }
  };

  const removeDevice = async (device: DeviceSubscription) => {
    setBusy(true);
    setError('');
    const registration = await navigator.serviceWorker.getRegistration('/');
    const activeSubscription = await registration?.pushManager.getSubscription();
    if (activeSubscription?.endpoint === device.endpoint) await activeSubscription.unsubscribe();
    const { error: deleteError } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('id', device.id)
      .eq('user_id', currentUser?.authUserId);
    if (deleteError) setError(deleteError.message);
    else {
      setMessage('Device subscription removed.');
      await loadDevices();
    }
    setBusy(false);
  };

  const testPush = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setError('Your secure session expired. Sign in again.');
      setBusy(false);
      return;
    }
    const response = await fetch('/api/push/test', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    const result = await response.json();
    if (!response.ok) setError(result.error || 'Test push failed.');
    else setMessage(result.accepted > 0
      ? `Push service accepted ${result.accepted} test notification(s). Check this device.`
      : 'No device push request was accepted. Check VAPID configuration and the delivery status.');
    await loadDevices();
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10">
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-xl sm:p-8">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-white/10 p-3"><BellRing className="h-7 w-7 text-sky-200" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-200">Technician PWA</p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">Repair Job Alerts</h2>
            <p className="mt-2 max-w-2xl text-sm text-blue-100">Register each phone or browser to receive system notifications for newly posted Open Raise jobs, including while the app is in the background.</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ${online ? 'bg-emerald-400/15 text-emerald-100' : 'bg-amber-400/15 text-amber-100'}`}>
            {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {online ? 'Internet connected' : 'Offline — alerts sync when connection returns'}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">Permission: {permission}</span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">Registered devices: {devices.length}</span>
        </div>
      </section>

      {message && <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800"><CheckCircle2 className="h-5 w-5 shrink-0" />{message}</div>}
      {error && <div role="alert" className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800"><AlertCircle className="h-5 w-5 shrink-0" />{error}</div>}

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Enable this device</h3>
            <p className="mt-1 text-sm text-slate-500">Permission is requested only after you press the button.</p>
          </div>
          <button type="button" onClick={enablePush} disabled={busy || !pushSupported || !vapidKey} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
            Register device
          </button>
        </div>
        {!vapidKey && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Push setup is pending: the public VAPID key has not been configured for this deployment.</p>}
        {permission === 'denied' && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">Notifications are blocked by device/browser settings. Open the site’s notification permissions in your browser settings and change them to Allow.</p>}
        <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-bold text-slate-800">iPhone setup</p>
          <ol className="mt-2 list-inside list-decimal space-y-1">
            <li>Open this site in Safari.</li>
            <li>Tap Share, then Add to Home Screen.</li>
            <li>Open the installed C-NET app and tap Register device.</li>
          </ol>
          <p className="mt-2 text-xs">Push is supported on compatible iOS versions for installed Home Screen web apps. Alerts still respect Focus, silent mode, and notification settings.</p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Registered devices</h3>
            <p className="mt-1 text-sm text-slate-500">Manage devices individually. The operating system controls its notification sound.</p>
          </div>
          <button type="button" onClick={testPush} disabled={busy || devices.length === 0} className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-800 disabled:opacity-50">Send test alert</button>
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {devices.length === 0 ? <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">No devices registered yet.</p> : devices.map((device) => (
            <div key={device.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
              <Smartphone className="h-5 w-5 shrink-0 text-slate-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-800">{device.user_agent || 'Registered browser device'}</p>
                <p className="mt-1 text-xs text-slate-500">Added {new Date(device.created_at).toLocaleString()} · {device.enabled ? 'Enabled' : 'Disabled'}</p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <input type="checkbox" checked={device.enabled} onChange={(event) => void saveDevicePreferences(device, { enabled: event.target.checked })} />
                Alerts
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <input type="checkbox" checked={device.sound_enabled} onChange={(event) => void saveDevicePreferences(device, { sound_enabled: event.target.checked })} />
                System sound
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <input type="checkbox" checked={device.vibration_enabled} onChange={(event) => void saveDevicePreferences(device, { vibration_enabled: event.target.checked })} />
                Vibration
              </label>
              <button type="button" onClick={() => void removeDevice(device)} disabled={busy} aria-label="Remove device" className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
