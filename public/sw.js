// QuickWrite service worker.
// - Page (index.html): network-first, so a new deploy shows up right away; cached copy when offline.
// - Hashed build files (/assets/*): cache-first, they never change once built.
// - Other same-origin files (icons, manifest, favicon): stale-while-revalidate.
// - Cross-origin requests (Supabase API/auth) are not touched.
// Bump CACHE_VERSION to throw away every old cache.

const CACHE_VERSION = 'v1'
const CACHE = `quickwrite-${CACHE_VERSION}`
const SCOPE = self.registration.scope // e.g. https://user.github.io/quickwrite/
const INDEX_URL = new URL('index.html', SCOPE).href

const PRECACHE = ['./', 'index.html', 'manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png'].map(
  (path) => new URL(path, SCOPE).href,
)

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('quickwrite-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !request.url.startsWith(SCOPE)) return

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request))
  } else if (url.pathname.includes('/assets/')) {
    event.respondWith(cacheFirst(request))
  } else {
    event.respondWith(staleWhileRevalidate(request, event))
  }
})

async function networkFirst(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(INDEX_URL, response.clone())
    return response
  } catch {
    return (await cache.match(INDEX_URL)) || (await cache.match(new URL('./', SCOPE).href)) || Response.error()
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) cache.put(request, response.clone())
  return response
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => cached)
  if (cached) {
    event.waitUntil(network)
    return cached
  }
  return network
}
