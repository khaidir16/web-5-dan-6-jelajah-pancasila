/* Service worker JELAJAH: semua berkas disimpan agar website tetap jalan tanpa internet.
 * Naikkan VERSION setiap kali ada berkas yang berubah agar cache lama dibersihkan. */
const PREFIX = "jelajah-";
const VERSION = PREFIX + "v4";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./assets/logo.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/fonts/plus-jakarta-sans-latin.woff2",
  "./assets/fonts/plus-jakarta-sans-latin-ext.woff2",
  "./js/core.js",
  "./js/data.js",
  "./js/app/base.js",
  "./js/app/home.js",
  "./js/app/discovery.js",
  "./js/app/inquiry.js",
  "./js/app/evaluasi.js",
  "./js/app/lkpd.js",
  "./js/app/modul.js",
  "./js/app/kelas.js",
  "./js/app/portal.js",
  "./js/app/konten.js",
  "./js/app/portofolio.js",
  "./js/app/dosen.js",
  "./js/app/main.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      // Cache Storage dipakai bersama satu origin (github.io), jadi hanya hapus cache milik JELAJAH.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: jawab dari cache, lalu perbarui cache di latar belakang.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const path = new URL(req.url).pathname;
      const scopePath = new URL(self.registration.scope).pathname;
      const isApp = path === scopePath || path === scopePath + "index.html";
      const navigate = req.mode === "navigate";
      // Navigasi ke halaman aplikasi memakai index.html dari cache; berkas lain (mis. README) tidak menimpanya.
      const key = navigate && isApp ? "./index.html" : req;
      const cached = await cache.match(key, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => {
          const html = (res && res.headers.get("Content-Type")) || "";
          const cacheable = res && res.ok && (!navigate || (isApp && html.includes("text/html")));
          if (cacheable) cache.put(key, res.clone());
          return res;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      const res = await network;
      return res || new Response("Offline: halaman belum tersimpan di perangkat ini.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    })
  );
});
