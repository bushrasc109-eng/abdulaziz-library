/* يجعل الموقع يعمل بدون إنترنت بعد أول زيارة */
const CACHE = 'library-v63';
const MUSHAF_CACHE = 'mushaf-v1';
const ASSETS = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/prayer.js', 'js/app.js', 'js/card.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon-180.png', 'icons/favicon-64.png', 'icons/title-logo.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MUSHAF_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const sameOrigin = url.origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;
  // الصوتيات تُترك للمتصفح مباشرة (طلبات جزئية Range) — أضمن للتشغيل في الآيفون
  if (e.request.headers.has('range') || /\.(m4a|mp3|mp4)$/i.test(url.pathname)) return;
  // المصحف: ملفات ثابتة لا تتغير — من الحفظ أولاً، وتبقى محفوظة عبر التحديثات
  if (sameOrigin && /\/(data\/mushaf|fonts)\//.test(url.pathname)) {
    e.respondWith(caches.open(MUSHAF_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // الشبكة أولاً (لتصل التحديثات)، ثم النسخة المحفوظة عند انقطاع الإنترنت
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});

/* ===== تنبيهات الأذان والأذكار ===== */
self.addEventListener('push', e => {
  let msg = {};
  try { msg = e.data ? e.data.json() : {}; } catch (err) { msg = { title: 'مكتبة عبدالعزيز موسى البحر', body: e.data ? e.data.text() : '' }; }
  const title = msg.title || 'مكتبة عبدالعزيز موسى البحر';
  e.waitUntil(self.registration.showNotification(title, {
    body: msg.body || '',
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    tag: msg.tag || 'library',
    lang: 'ar',
    dir: 'rtl',
    renotify: true,
    data: { url: msg.url || './' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  // الإشعار يحمل رابط github.io، فمن ثبّت الموقع من رابط آخر (vercel) كان يُفتح له متصفح منفصل
  // بلا موقعه المحفوظ فيطلب الموقع من جديد. نفتح نفس الصفحة (#...) داخل نسخة الموقع المثبّتة نفسها.
  const raw = (e.notification.data && e.notification.data.url) || './';
  let hash = ''; try { hash = new URL(raw, self.registration.scope).hash; } catch (err) { }
  // إشعار سورة الكهف يحمل رابط quran.com: نفتحها في مصحف الموقع
  const q = raw.match(/quran\.com\/ar\/(\d+)/); if (q) hash = `#/mushaf?s=${q[1]}&w=${q[1]}`;
  const url = self.registration.scope + hash;
  e.waitUntil((async () => {
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope) && 'focus' in w) {
        if (new URL(url).origin === self.location.origin) { try { await w.navigate(url); } catch (err) { } }
        else { return clients.openWindow(url); }
        return w.focus();
      }
    }
    return clients.openWindow(url);
  })());
});
