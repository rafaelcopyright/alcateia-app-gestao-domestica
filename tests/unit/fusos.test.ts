import { expect, it } from 'vitest'
import { normalizarFuso } from '../../src/shared/lib/fusos'

it.each(['Factory', 'posix/America/Sao_Paulo', 'right/America/Sao_Paulo', 'Fuso/Invalido', ''])('recusa fuso incompatível %s', (fuso) => expect(() => normalizarFuso(fuso)).toThrow('entrada_invalida'))
it('normaliza espaços e aliases aceitos pelo navegador', () => {
  expect(normalizarFuso(' America/Sao_Paulo ')).toBe('America/Sao_Paulo')
  expect(normalizarFuso('Etc/UTC')).toBe('UTC')
  expect(normalizarFuso('US/Eastern')).toBe('America/New_York')
})
