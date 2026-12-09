import type { WorkboxPlugin } from 'workbox-core'

export const SEM_CACHE_PRIVADO: WorkboxPlugin = {
  cacheWillUpdate: async () => null,
  cachedResponseWillBeUsed: async () => undefined,
}
export function ehRequisicaoPrivada(pedido: Request, url: URL, origem: string): boolean {
  return pedido.headers.has('authorization') || pedido.headers.has('apikey') ||
    url.origin !== origem || /^\/(rest|auth|functions|storage)\/v1(?:\/|$)/.test(url.pathname) ||
    ['access_token', 'refresh_token', 'code', 'token', 'codigo'].some((chave) => url.searchParams.has(chave))
}
