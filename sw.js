/* Service worker — DHP Creative Command Portal / AI WhatsApp
   Tugas: syarat pemasangan aplikasi, menerima Web Push (tugas & pesan dari moderator, chat WA),
   menampilkan notifikasi (bunyi + getar), dan membuka halaman yang tepat saat notifikasi diketuk. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () { /* jaringan langsung; data selalu terbaru */ });

self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  var isWa = !!d.conv;
  var title = d.title || (isWa ? 'Chat WhatsApp baru' : 'DHP Creative');
  var url = d.url || (isWa ? (self.registration.scope + '?app=wa') : (self.registration.scope + (d.page ? ('?go=' + encodeURIComponent(d.page)) : '')));
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    // aplikasi sedang terbuka & terlihat → sudah ada popup + bunyi di dalam aplikasi, tidak perlu dobel
    for (var i = 0; i < list.length; i++) if (list[i].visibilityState === 'visible' && list[i].focused) return null;
    return self.registration.showNotification(title, {
      body: d.body || '', tag: d.tag || ('dhp-' + (d.conv || 'new')), renotify: true, vibrate: [180, 80, 180],
      icon: d.icon || undefined, badge: d.badge || undefined,
      data: { conv: d.conv || null, page: d.page || null, url: url }
    });
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var data = e.notification.data || {};
  var url = data.url || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if ('focus' in c) {
        if (data.conv) c.postMessage({ type: 'wa-open', conv: data.conv });
        else if (data.page) c.postMessage({ type: 'go', page: data.page });
        return c.focus();
      }
    }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
