/* Keeps a copy of the page so it still opens when the Wi-Fi is down.
   It always tries the network first, so changes show up on the next reload. */
var CACHE = "kitchen-v2";
var FILES = ["./", "index.html", "recipes.js", "icon.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || e.request.url.indexOf(self.registration.scope) !== 0) { return; }
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) { throw new Error("bad response"); }
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true });
    })
  );
});
