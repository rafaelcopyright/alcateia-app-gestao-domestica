import type { ItemCompra } from './compras-repository'

export type ItemOtimista = ItemCompra & { operacaoOtimista?: string }

export function anteciparMarcacao(itens: ItemOtimista[], anterior: ItemCompra, comprado: boolean, membro: string, operacao: string, agora: string): ItemOtimista[] {
  return itens.map((atual) => atual.id === anterior.id && atual.version === anterior.version ? { ...atual, comprado, comprado_por: comprado ? membro : null, comprado_em: comprado ? agora : null, operacaoOtimista: operacao } : atual)
}

export function confirmarMarcacao(itens: ItemOtimista[], salvo: ItemCompra, operacao: string): ItemOtimista[] {
  return itens.map((atual) => atual.id === salvo.id && (atual.operacaoOtimista === operacao || atual.version < salvo.version) ? salvo : atual)
}

export function reverterMarcacaoPendente(itens: ItemOtimista[], anterior: ItemCompra, operacao: string): ItemOtimista[] {
  return itens.map((atual) => atual.id === anterior.id && atual.operacaoOtimista === operacao && atual.version === anterior.version ? anterior : atual)
}
