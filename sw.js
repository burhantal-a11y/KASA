
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js');

const C = 'kasa-v24';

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

firebase.initializeApp({
  apiKey: 'AIzaSyB2kaI0JVAGIzAQPf56p8fG-RgxY44niu8',
  authDomain: 'kasa-55f4f.firebaseapp.com',
  projectId: 'kasa-55f4f',
  messagingSenderId: '837769641947',
  appId: '1:837769641947:web:87dd057f4f77d8ed77f1fe'
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const data = payload.data || {};
  if (payload.notification) return;
  return self.registration.showNotification(
    data.title || 'KASA',
    {
      body: data.body || 'Bugünkü harcamalarını kaydetmeyi unutma!',
      tag: 'kasa-reminder',
      data: {url: self.registration.scope}
    }
  );
});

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
