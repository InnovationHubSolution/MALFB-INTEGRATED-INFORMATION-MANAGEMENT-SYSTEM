var CACHE = 'fpifsts-field-v2';
var FILES = [
    '/field.html',
    '/css/fpifsts-field.css',
    '/js/fpifsts-field.js',
    '/field-manifest.webmanifest'
];

self.addEventListener('install', function (event) {
    event.waitUntil(caches.open(CACHE).then(function (cache) {
        return cache.addAll(FILES);
    }));
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (key) { return key !== CACHE; }).map(function (key) {
            return caches.delete(key);
        }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
    if (event.request.method !== 'GET') return;
    var url = new URL(event.request.url);
    if (url.pathname.indexOf('/api/') === 0) return;
    event.respondWith(caches.match(event.request).then(function (cached) {
        return cached || fetch(event.request);
    }));
});
