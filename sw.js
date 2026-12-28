const C = 'kasa-v2';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C).then(c =>
      c.addAll(['./', './index.html', './manifest.json'])
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k =>
        k.startsWith('kasa-') && k !== C
      ).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) {
        const copy = r.clone();
        caches.open(C).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {}

  const data = payload.notification || payload.data || {};

  event.waitUntil(
    self.registration.showNotification(
      data.title || 'KASA',
      {
        body: data.body || 'Bugünkü harcamalarını kaydetmeyi unutma!',
        tag: 'kasa-reminder',
        data: { url: self.registration.scope }
      }
    )
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(clients => {
      for (const client of clients) {
        if (client.url.startsWith(self.registration.scope)) {
          return client.focus();
        }
      }
      return self.clients.openWindow(self.registration.scope);
    })
  );
});
