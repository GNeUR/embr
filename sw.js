// Embr - pellet bag tracker
// Copyright (C) 2026 GNeUR
// SPDX-License-Identifier: GPL-3.0-or-later
// This program comes with ABSOLUTELY NO WARRANTY. See the LICENSE file.

// Embr service worker: makes the app work offline.
// Bump VERSION on every release, here, in app.js and in CHANGELOG.md.
const VERSION = '0.6.1';
const PREFIX = 'embr-';
const CACHE = PREFIX + VERSION;
const NCACHE = PREFIX + 'status'; // written by the app, must survive updates
const KEEP = [CACHE, NCACHE];
const SHELL = ['./index.html', './app.js', './manifest.webmanifest', './fonts/inter-latin-wght-normal.woff2', './fonts/inter-latin-ext-wght-normal.woff2', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './icon-mono-512.png', './apple-touch-icon.png', './favicon-32.png', './badge-96.png'];
const INDEX = new URL('./index.html', self.location).href;
const HOME = new URL('./', self.location).href;

// addAll stores nothing if even one file is missing or answers with an error.
const fill = () => caches.open(CACHE).then(c => c.addAll(SHELL.map(f => new Request(f, { cache: 'reload' }))));

self.addEventListener('install', e => e.waitUntil(fill().then(() => self.skipWaiting())));

// All apps on this site share one cache storage, so only Embr's own old copies are deleted.
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys())
    if (k.startsWith(PREFIX) && !KEEP.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

// The page and its files always come from the same saved version. Updates arrive as a new service worker.
self.addEventListener('fetch', e => {
  const req = e.request, url = req.url.split(/[?#]/)[0];
  if (req.method !== 'GET' || !url.startsWith(HOME)) return;
  const key = url === HOME ? INDEX : url;
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(key);
    if (hit) return hit;
    // The copy is gone, for example deleted by another app: answer from the network and save it again.
    if (key === INDEX) e.waitUntil(fill().catch(() => {}));
    // no-cache: never mix in an older file that the browser still remembers.
    return req.mode === 'navigate' && key !== INDEX ? fetch(req) : fetch(req.url, { cache: 'no-cache' });
  })());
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
