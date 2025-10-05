
self.addEventListener('install', e=>{
  e.waitUntil(caches.open('app-v1').then(cache=>cache.addAll([
    '/',
    '/index.html',
    '/assets/css/style.css',
    '/assets/js/stock.js'
  ])));
});
self.addEventListener('fetch', e=>{
  e.respondWith(caches.match(e.request).then(res=>res || fetch(e.request)));
});
