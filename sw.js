// Embr - pellet bag tracker
// Copyright (C) 2026 GNeUR
// SPDX-License-Identifier: GPL-3.0-or-later

// Embr service worker: makes the app work offline.
// Bump VERSION on every release so phones pick up the new files.
const VERSION = 'embr-0.5.0';
const NCACHE = 'embr-status'; // written by the app, never deleted here
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-32.png', './badge-96.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== NCACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Pages: try the network first so updates arrive, fall back to the cached copy offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put('./index.html', copy));
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // Everything else (icons, fonts): cache first, then network, and keep a copy.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});

/* ---------- low-stock notifications ---------- */
const DAY = 86400000;
const readJSON = key => caches.open(NCACHE).then(c => c.match(key)).then(r => r ? r.json() : null).catch(() => null);
const putJSON = (key, obj) => caches.open(NCACHE).then(c => c.put(key, new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } })));

// Same rule as stockMessage() in index.html: the message to show, or null when stock is fine.
function stockMessage(s) {
  if (!s || s.empty) return null;
  if (s.stock <= 0) return { title: 'Out of pellet', body: 'No bags left. Add a purchase when you restock.' };
  const dl = s.rate ? Math.floor(s.stock / s.rate) : null;
  const low = s.mode === 'bags' ? s.stock <= s.threshold : (dl != null && dl <= s.threshold);
  if (!low) return null;
  const bags = s.stock === 1 ? '1 bag left' : s.stock + ' bags left';
  return { title: 'Pellet running low', body: dl != null ? `${bags}, about ${dl} ${dl === 1 ? 'day' : 'days'} at your pace.` : bags + '.' };
}

// Daily reminder: Chrome wakes the worker now and then (timing decided by Chrome).
async function dailyCheck() {
  const s = await readJSON('./status.json');
  if (!s || !s.notify || Notification.permission !== 'granted') return;
  const m = stockMessage(s);
  if (!m) return;
  const last = (await readJSON('./notified.json')) || { t: 0 };
  if (Date.now() - last.t < 0.8 * DAY) return; // at most about once a day
  await self.registration.showNotification(m.title, { body: m.body, tag: 'embr-stock', renotify: true, icon: 'icon-192.png', badge: 'badge-96.png' });
  await putJSON('./notified.json', { t: Date.now() });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'embr-low-stock') e.waitUntil(dailyCheck()); });

// Tapping the notification opens (or brings back) the app.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
