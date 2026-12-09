import { describe, expect, it } from 'vitest'
import { ehRequisicaoPrivada } from '../../src/pwa/cache-policy'

const ORIGEM = 'https://alcateia.example'
describe('fronteira de cache do PWA', () => {
  it.each(['/rest/v1/transacoes', '/auth/v1/user', '/functions/v1/excluir', '/storage/v1/object/arquivo', '/?access_token=segredo', '/convite?codigo=TESTE'])('identifica %s como privado', (caminho) => {
    const url = new URL(caminho, ORIGEM)
    expect(ehRequisicaoPrivada(new Request(url), url, ORIGEM)).toBe(true)
  })
  it('recusa origem externa e credenciais mesmo em URL de asset', () => {
    const externa = new URL('https://projeto.supabase.co/rest/v1/transacoes')
    expect(ehRequisicaoPrivada(new Request(externa), externa, ORIGEM)).toBe(true)
    const asset = new URL('/assets/app.js', ORIGEM)
    expect(ehRequisicaoPrivada(new Request(asset, { headers: { Authorization: 'Bearer fixture' } }), asset, ORIGEM)).toBe(true)
    expect(ehRequisicaoPrivada(new Request(asset, { headers: { apikey: 'fixture' } }), asset, ORIGEM)).toBe(true)
    expect(ehRequisicaoPrivada(new Request(asset), asset, ORIGEM)).toBe(false)
  })
})
