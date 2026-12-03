/* Service worker — AI WhatsApp / Command Portal
   Tugas: syarat pemasangan aplikasi, menampilkan notifikasi (bunyi + getar), membuka chat saat notifikasi diketuk,
   dan siap menerima Web Push (event "push") bila backend push diaktifkan. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () { /* jaringan langsung; data selalu terbaru */ });

self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'Chat WhatsApp baru';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '', tag: d.tag || ('wai-' + (d.conv || 'new')), renotify: true, vibrate: [180, 80, 180],
    icon: d.icon || undefined, data: { conv: d.conv || null, url: d.url || (self.registration.scope + '?app=wa') }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var data = e.notification.data || {}; var url = data.url || (self.registration.scope + '?app=wa');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if ('focus' in c) { c.postMessage({ type: 'wa-open', conv: data.conv }); return c.focus(); }
    }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
