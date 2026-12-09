import { CATEGORIAS_COMPRA } from './compras-domain'

interface Propriedades { quantidade: string; categoria: string; definirQuantidade: (valor: string) => void; definirCategoria: (valor: string) => void; pendente: boolean }

export function CamposItem({ quantidade, categoria, definirQuantidade, definirCategoria, pendente }: Propriedades) {
  return <div className="item-fields"><label>Quantidade <span className="optional">opcional</span><input inputMode="decimal" placeholder="Ex.: 2 ou 0,5" maxLength={8} value={quantidade} readOnly={pendente} onChange={(evento) => definirQuantidade(evento.target.value)} /></label>
    <label>Categoria<select value={categoria} disabled={pendente} onChange={(evento) => definirCategoria(evento.target.value)}>{CATEGORIAS_COMPRA.map((opcao) => <option key={opcao.valor} value={opcao.valor}>{opcao.rotulo}</option>)}</select></label></div>
}
