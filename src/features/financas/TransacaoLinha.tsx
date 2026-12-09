import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'
import type { Transacao } from './financas-repository'
import { marcarTransacao, excluirTransacao } from './financas-service'
import { useAcaoFinanceira } from './use-financas'
import { formatarBRL } from './dinheiro'

export function TransacaoLinha({ transacao, contexto, editar }: { transacao: Transacao; contexto: ContextoAlcateia; editar: () => void }) {
  const [exclusao, definirExclusao] = useState<Transacao | null>(null)
  const marcacao = useAcaoFinanceira(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, () => marcarTransacao(transacao, transacao.status === 'pago' ? 'pendente' : 'pago'))
  const remocao = useAcaoFinanceira(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, () => excluirTransacao(exclusao ?? transacao), () => definirExclusao(null))
  const autor = contexto.membros.find((membro) => membro.id === transacao.autorId && !membro.removido_at)?.apelido ?? 'Ex-membro'
  return <li className="finance-row" data-transacao-id={transacao.id} data-version={transacao.version}>
    <div className="finance-copy"><strong>{transacao.descricao}</strong><small>{transacao.data.split('-').reverse().join('/')} · Por {autor}</small><span className="finance-kind">{transacao.tipo === 'receita' ? 'Receita' : 'Despesa'}</span></div>
    <strong className="finance-value">{formatarBRL(BigInt(transacao.valorCentavos))}</strong>
    <div className="finance-row-actions">
      <button className="finance-status" role="checkbox" aria-checked={transacao.status === 'pago'} aria-label={`Pago: ${transacao.descricao}`} disabled={marcacao.pendente || remocao.pendente} onClick={marcacao.executar}>{marcacao.pendente ? 'Salvando…' : transacao.status === 'pago' ? '✓ Pago' : 'Pendente'}</button>
      <button className="icon-button" aria-label={`Editar ${transacao.descricao}`} disabled={marcacao.pendente} onClick={editar}><Pencil size={18} aria-hidden="true" /></button>
      <button className="icon-button" aria-label={`Excluir ${transacao.descricao}`} disabled={marcacao.pendente} onClick={() => definirExclusao(transacao)}><Trash2 size={18} aria-hidden="true" /></button>
    </div>
    {marcacao.erro && <p className="error-message" role="alert">{mensagemDeErro(marcacao.erro)}</p>}
    {exclusao && <Confirmacao titulo="Excluir lançamento?" cancelar={() => definirExclusao(null)} confirmar={remocao.executar} pendente={remocao.pendente} rotulo="Excluir lançamento"><p>Excluir “{exclusao.descricao}” de {formatarBRL(BigInt(exclusao.valorCentavos))}? O resumo do mês será atualizado para todos.</p>{remocao.erro && <p role="alert" className="error-message">{mensagemDeErro(remocao.erro)}</p>}</Confirmacao>}
  </li>
}
