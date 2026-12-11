import { afterEach, expect, test, vi } from 'vitest'
import { criarIdentificador } from '../../src/shared/lib/identificadores'

afterEach(() => vi.unstubAllGlobals())
test('gera UUID v4 com fonte criptográfica quando randomUUID não está disponível', () => {
  const preencher = globalThis.crypto.getRandomValues.bind(globalThis.crypto)
  vi.stubGlobal('crypto', { getRandomValues: preencher })
  const identificadores = Array.from({ length: 100 }, criarIdentificador)
  expect(new Set(identificadores).size).toBe(100)
  for (const identificador of identificadores) expect(identificador).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
})
test('recusa navegador sem fonte criptográfica', () => {
  vi.stubGlobal('crypto', undefined)
  expect(criarIdentificador).toThrow('navegador_incompativel')
})
