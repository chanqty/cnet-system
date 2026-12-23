'use client';

import React, { useState } from 'react';
import { AlertCircle, Bell, Check, Loader2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';

export const NotificationCenterModule: React.FC = () => {
  const { currentUser, notifications, notificationError, setActiveModule, markNotificationRead } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const markRead = async (id: string) => {
    setBusy(true);
    await markNotificationRead(id);
    setError('');
    setBusy(false);
  };

  const markAllRead = async () => {
    if (!currentUser?.authUserId) return;
    setBusy(true);
    const { error: updateError } = await supabase
      .from('app_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('recipient_user_id', currentUser.authUserId)
      .eq('is_read', false);
    setError(updateError?.message || '');
    setBusy(false);
  };

  const openNotification = async (notification: any) => {
    if (!notification.is_read) await markRead(notification.id);
    const target = notification.data?.url;
    if (target && typeof window !== 'undefined') {
      window.history.replaceState(null, '', target);
      setActiveModule('open-raise');
      return;
    }
    setActiveModule('open-raise');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10">
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Updates for {currentUser?.fullName}</p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">Notifications</h2>
          <p className="mt-1 text-sm text-slate-500">Saved to your account and synchronized in real time.</p>
        </div>
        <button type="button" onClick={markAllRead} disabled={busy || notifications.every((item) => item.is_read)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Mark all read
        </button>
      </section>

      {(error || notificationError) && <div role="alert" className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error || notificationError}</div>}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {notifications.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Bell className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-3 font-bold text-slate-700">You’re all caught up</p>
            <p className="mt-1 text-sm text-slate-500">New repair-job alerts will appear here.</p>
          </div>
        ) : notifications.map((notification) => (
          <button key={notification.id} type="button" onClick={() => void openNotification(notification)} className={`flex w-full items-start gap-4 border-b border-slate-100 p-5 text-left transition hover:bg-blue-50/60 ${notification.is_read ? 'bg-white' : 'bg-blue-50/40'}`}>
            <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notification.is_read ? 'bg-slate-200' : 'bg-blue-600'}`} />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 font-extrabold text-slate-900">
                {notification.title}
                {!notification.is_read && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-800">New</span>}
              </span>
              <span className="mt-1 block text-sm leading-6 text-slate-600">{notification.message}</span>
              {notification.data?.jobReference && <span className="mt-2 inline-flex rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">{notification.data.jobReference} · {notification.data.priority}</span>}
              <span className="mt-2 block text-xs text-slate-400">{new Date(notification.created_at).toLocaleString()}</span>
            </span>
          </button>
        ))}
      </section>
    </div>
  );
};
