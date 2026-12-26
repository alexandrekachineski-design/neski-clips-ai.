'use strict';
const PREFIX = 'neski-clips-pwa-';
const CACHE = PREFIX + 'v1';
const SHELL = ['./','./index.html','./live.html','./biblioteca.html','./library.js','./app.js','./app.css','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png'];
const URLS = new Set(SHELL.map(path => new URL(path,self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url); url.search='';url.hash='';
  if (!URLS.has(url.href)) return; // Never cache user media, CDN streams or third-party URLs.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') await cache.put(url.href,res.clone());
      return res;
    } catch {
      return await cache.match(url.href) || Response.error();
    }
  })());
});
