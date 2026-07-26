// Minimal service worker: caches the app shell so Drizz can be installed
// and reopened instantly. Weather data itself still comes from the network.
const base = self.location.pathname.replace(/sw\.js$/, '')
const CACHE_NAME = 'drizz-shell-v1'
const SHELL_ASSETS = [
  base,
  `${base}manifest.webmanifest`,
  `${base}icons/icon-192.png`,
  `${base}icons/icon-512.png`,
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  // Network-first for API/data calls, cache-first for the app shell/static files.
  const url = new URL(request.url)
  const isSameOrigin = url.origin === self.location.origin

  if (isSameOrigin && (SHELL_ASSETS.includes(url.pathname) || request.destination === 'script' || request.destination === 'style' || request.destination === 'document')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((res) => {
            caches.open(CACHE_NAME).then((cache) => cache.put(request, res.clone()))
            return res
          })
          .catch(() => cached)
        return cached || network
      })
    )
  }
})
