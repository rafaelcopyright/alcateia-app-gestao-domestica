import { useState } from 'react'
import type { ItemCompra, ListaCompra } from './compras-repository'
import { limparComprados, type ReferenciaItem } from './limpeza-service'
import { useAcaoCompras } from './use-compras'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'

export function LimpezaCompras({ usuario, lista, itens }: { usuario: string; lista: ListaCompra; itens: ItemCompra[] }) {
  const [observados, definirObservados] = useState<ReferenciaItem[] | null>(null)
  const [desfazer, definirDesfazer] = useState<ReferenciaItem[]>([])
  const [mensagem, definirMensagem] = useState('')
  const [erro, definirErro] = useState('')
  const limpar = useAcaoCompras(usuario, lista.alcateia_id, (referencias: ReferenciaItem[]) => limparComprados(lista, referencias), (resultado) => {
    definirObservados(null); definirDesfazer(resultado.alterados)
    definirMensagem(`${resultado.alterados.length} itens removidos. ${resultado.ignorados ? `${resultado.ignorados} foram preservados porque mudaram.` : ''}`)
    definirErro(resultado.erro ? mensagemDeErro(resultado.erro) : '')
  })
  const restaurar = useAcaoCompras(usuario, lista.alcateia_id, () => limparComprados(lista, desfazer, true), (resultado) => {
    definirDesfazer(resultado.pendentes)
    definirMensagem(`${resultado.alterados.length} itens restaurados. ${resultado.ignorados ? `${resultado.ignorados} não puderam ser restaurados porque mudaram.` : ''}`)
    definirErro(resultado.erro ? mensagemDeErro(resultado.erro) : '')
  })
  const comprados = itens.filter((item) => item.comprado)
  return <div className="purchase-cleanup"><div className="actions-row">{comprados.length > 0 && <button className="text-button" disabled={limpar.pendente || restaurar.pendente} onClick={() => definirObservados(comprados.map(({ id, version }) => ({ id, version })))}>Limpar itens comprados</button>}{desfazer.length > 0 && <button className="button secondary" disabled={limpar.pendente || restaurar.pendente} onClick={() => restaurar.executar(undefined)}>Desfazer limpeza</button>}</div>
    {mensagem && <p role="status" className="form-note">{mensagem}</p>}{erro && <p role="alert" className="error-message">{erro}</p>}
    {observados && <Confirmacao titulo="Limpar itens comprados?" cancelar={() => definirObservados(null)} confirmar={() => limpar.executar(observados)} pendente={limpar.pendente} rotulo="Limpar comprados"><p>{observados.length} itens sairão da lista. Se alguém alterar um deles antes da limpeza, ele será preservado. Você poderá desfazer enquanto permanecer nesta lista.</p></Confirmacao>}
  </div>
}
