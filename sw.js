/* Service worker: siteyi ve fotoğrafları önbelleğe alır, internet yokken de açılır.
   İçeriği güncellediğinde SURUM'u değiştirmen gerekmez (sayfalar önce internetten alınır),
   ama fotoğrafı AYNI isimle değiştirirsen SURUM'u bir artır (örn. masal-v3). */
var SURUM = "masal-v3";
var CEKIRDEK = [
  "./", "index.html", "css/style.css", "fonts/fonts.css",
  "js/temalar.js", "js/parcaciklar.js", "js/app.js", "js/duzenle.js", "data/icerik.js",
  "manifest.webmanifest", "images/icons/icon-192.png", "images/icons/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SURUM).then(function (c) {
    return Promise.all(CEKIRDEK.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (anahtarlar) {
    return Promise.all(anahtarlar.filter(function (k) { return k !== SURUM; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function sesMi(url) { return /\.(m4a|mp3|ogg|opus|aac|wav|mp4|webm|mov)(\?|$)/i.test(url); }
function medyaMi(url) { return /\.(webp|jpe?g|png|gif|svg|avif|woff2?|ttf)(\?|$)/i.test(url); }

self.addEventListener("fetch", function (e) {
  var istek = e.request;
  if (istek.method !== "GET") return;
  var url = new URL(istek.url);
  if (url.origin !== self.location.origin) return;
  if (sesMi(url.pathname)) return; // ses dosyaları doğrudan ağdan (iPhone'da kaydırma/range için)

  if (medyaMi(url.pathname)) {
    // Önce önbellek, yoksa ağ
    e.respondWith(caches.match(istek).then(function (c) {
      return c || fetch(istek).then(function (y) {
        if (y && y.ok) { var k = y.clone(); caches.open(SURUM).then(function (o) { o.put(istek, k); }); }
        return y;
      });
    }));
    return;
  }
  // Sayfa, yazı ve içerik: önce ağ (güncel kalsın), internet yoksa önbellek
  e.respondWith(fetch(istek, { cache: "no-cache" }).then(function (y) {
    if (y && y.ok) { var k = y.clone(); caches.open(SURUM).then(function (o) { o.put(istek, k); }); }
    return y;
  }).catch(function () {
    return caches.match(istek).then(function (c) { return c || caches.match("index.html"); });
  }));
});

self.addEventListener("message", function (e) {
  var v = e.data || {};
  if (v.tur !== "onbellege-al" || !Array.isArray(v.adresler)) return;
  e.waitUntil(caches.open(SURUM).then(function (o) {
    return Promise.all(v.adresler.map(function (u) {
      return o.match(u).then(function (var_) { return var_ || o.add(u).catch(function () {}); });
    }));
  }));
});
