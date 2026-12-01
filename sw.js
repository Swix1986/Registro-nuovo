const C = 'sf-studio-sc-swiss-v15';
const ASSETS = ['./', './index.html', './manifest.json', './icon-san-carlo.svg'];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(C).then(function(cache) { return cache.addAll(ASSETS); }).then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k) { return k !== C; }).map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function(cached) {
      var fetchPromise = fetch(event.request)
        .then(function(res) {
          if (res && res.status === 200 && res.type === 'basic') {
            var clone = res.clone();
            caches.open(C).then(function(cache) { cache.put(event.request, clone); });
          }
          return res;
        })
        .catch(function() { return cached || caches.match('./index.html'); });
      return cached || fetchPromise;
    })
  );
});
