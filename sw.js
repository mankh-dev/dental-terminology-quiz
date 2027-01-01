/* Dental Anatomy — service worker.
   Bump VERSION on every deploy: a new version installs, takes over and the
   page reloads itself once, so an installed app never sticks on old HTML. */
var VERSION = "v1";
var CACHE = "dental-anatomy-" + VERSION;
var SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", function(event){
  event.waitUntil((async function(){
    var cache = await caches.open(CACHE);
    await Promise.all(SHELL.map(function(url){
      return cache.add(new Request(url, { cache: "reload" })).catch(function(){});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", function(event){
  event.waitUntil((async function(){
    var keys = await caches.keys();
    await Promise.all(keys.map(function(key){
      if (key.indexOf("dental-anatomy-") === 0 && key !== CACHE) return caches.delete(key);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", function(event){
  var req = event.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;   /* counter + fonts outside stay untouched */

  var accept = req.headers.get("accept") || "";
  var isHTML = req.mode === "navigate" || accept.indexOf("text/html") !== -1;

  if (isHTML) {
    /* network first: a new deploy always wins when there is a network */
    event.respondWith((async function(){
      try {
        var sep = req.url.indexOf("?") === -1 ? "?" : "&";
        var fresh = await fetch(req.url + sep + "_sw=" + Date.now(), {
          cache: "no-store", credentials: "same-origin", redirect: "follow"
        });
        if (fresh && fresh.ok) {
          var cache = await caches.open(CACHE);
          cache.put(req, fresh.clone()).catch(function(){});
        }
        return fresh;
      } catch (e) {
        var cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        var shell = await caches.match("./index.html");
        if (shell) return shell;
        throw e;
      }
    })());
    return;
  }

  /* everything else: cache first, then network, and keep what comes back */
  event.respondWith((async function(){
    var hit = await caches.match(req);
    if (hit) return hit;
    var res = await fetch(req);
    if (res && res.ok && res.type === "basic") {
      var cache = await caches.open(CACHE);
      cache.put(req, res.clone()).catch(function(){});
    }
    return res;
  })());
});
