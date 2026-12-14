/// <reference lib="webworker" />
import { clientsClaim, setCacheNameDetails } from 'workbox-core'
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from 'workbox-precaching'
import { registerRoute, setCatchHandler } from 'workbox-routing'
import { NetworkFirst, NetworkOnly } from 'workbox-strategies'
import type { PrecacheEntry } from 'workbox-precaching'
import { SEM_CACHE_PRIVADO, ehRequisicaoPrivada } from './cache-policy'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: PrecacheEntry[] }
setCacheNameDetails({ prefix: 'alcateia', suffix: 'v1' })
const arquivos = self.__WB_MANIFEST
const urlsPublicas = new Set(arquivos.map((arquivo) => new URL(typeof arquivo === 'string' ? arquivo : arquivo.url, self.location.origin).pathname))
const semCache = { cacheName: 'alcateia-sem-dados', plugins: [SEM_CACHE_PRIVADO], fetchOptions: { cache: 'no-store' as const } }

registerRoute(({ url }) => url.pathname.startsWith('/auth/v1/'), new NetworkOnly({ fetchOptions: { cache: 'no-store' } }))
registerRoute(({ request, url }) => ehRequisicaoPrivada(request, url, self.location.origin), new NetworkFirst(semCache))
// O Precache do Workbox usa CacheFirst para os arquivos públicos versionados.
precacheAndRoute(arquivos, { cleanURLs: false })
cleanupOutdatedCaches()
registerRoute(({ request }) => request.mode === 'navigate', new NetworkFirst(semCache))
setCatchHandler(async ({ request }) => {
  if (request.mode === 'navigate') return await matchPrecache('/offline.html') ?? Response.error()
  return Response.error()
})

async function limparCachesPrivados() {
  for (const nome of await caches.keys()) {
    const cache = await caches.open(nome)
    for (const pedido of await cache.keys()) {
      const url = new URL(pedido.url)
      if (ehRequisicaoPrivada(pedido, url, self.location.origin) || !urlsPublicas.has(url.pathname)) await cache.delete(pedido)
    }
    if ((await cache.keys()).length === 0) await caches.delete(nome)
  }
}
self.addEventListener('activate', (evento) => evento.waitUntil(limparCachesPrivados()))
clientsClaim()
self.addEventListener('message', (evento) => {
  if (evento.data?.tipo === 'LIMPAR_CACHE_PRIVADO') evento.waitUntil(limparCachesPrivados())
  if (evento.data?.tipo !== 'ATUALIZAR_ALCATEIA') return
  evento.waitUntil((async () => {
    const janelas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    // O selo do Netlify também aparece como cliente, mas não é uma aba do app.
    const abas = janelas.filter((janela) => janela.frameType !== 'nested')
    if (abas.length > 1) { evento.ports[0]?.postMessage('outras_abas'); return }
    evento.ports[0]?.postMessage('atualizando')
    await self.skipWaiting()
  })())
})
