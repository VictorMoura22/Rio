// Página: rede primeiro, cópia local sem sinal. Arquivos com hash no nome nunca mudam: cópia local primeiro.
const CACHE = 'rio-1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  const rede = async c => { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r }
  e.respondWith(caches.open(CACHE).then(async c =>
    u.pathname.includes('/assets/') ? await c.match(e.request) ?? rede(c) : rede(c).catch(async () => await c.match(e.request) ?? Response.error())))
})
