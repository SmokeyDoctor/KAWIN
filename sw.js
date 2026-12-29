/* Aplikasi tetap bisa dibuka tanpa internet. File sendiri: jaringan dulu, simpanan sebagai cadangan. */
const NAMA = 'nikah-v2';
const FILE = ['./', 'index.html', 'style.css', 'data.js', 'hitung.js', 'firebase-config.js', 'sync.js', 'app.js', 'manifest.webmanifest', 'ikon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NAMA).then(c => c.addAll(FILE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nikah-') && x !== NAMA).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
const simpan = (req, res) => { if (res.ok) { const salin = res.clone(); caches.open(NAMA).then(c => c.put(req, salin)); } return res; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => simpan(e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => simpan(e.request, x))));
  }
});
