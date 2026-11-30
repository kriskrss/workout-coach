const CACHE = "workout-coach-shell-v1";
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "reset.html",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith(".mp3")) return;
  const isNav = req.mode === "navigate";
  const rel = url.pathname.replace(/^.*\//, "");
  const isShell = isNav || rel === "" || SHELL.includes(rel) || url.pathname.endsWith("/icons/icon-180.png") || url.pathname.endsWith("/icons/icon-192.png") || url.pathname.endsWith("/icons/icon-512.png");
  if (!isShell) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && !url.searchParams.has("reset")) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(isNav ? "./" : req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (isNav ? caches.match("./") : Response.error())))
  );
});
