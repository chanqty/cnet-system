self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  if (!event.data) return;
  const payload = event.data.json();
  const options = {
    body: payload.body || 'A new repair job requires your attention.',
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: payload.tag || payload.data?.jobId || 'cnet-repair-job',
    renotify: false,
    requireInteraction: true,
    silent: payload.soundEnabled === false,
    vibrate: payload.vibrationEnabled === false ? [] : [250, 100, 250],
    data: {
      url: payload.url || payload.data?.url || '/',
      jobId: payload.data?.jobId,
      jobReference: payload.data?.jobReference,
      notificationId: payload.notificationId
    }
  };
  event.waitUntil(self.registration.showNotification(payload.title || 'NEW REPAIR JOB AVAILABLE!', options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin);
  if (target.origin === self.location.origin && event.notification.data?.notificationId) {
    target.searchParams.set('notificationId', event.notification.data.notificationId);
  }
  const targetUrl = target.origin === self.location.origin ? target.href : self.location.origin;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((client) => new URL(client.url).origin === self.location.origin);
      if (existing) {
        return existing.navigate(targetUrl).then((client) => client?.focus());
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
