import { Circle, Check } from 'lucide-react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import type { OcorrenciaAgenda } from './agenda-types'
import type { Lembrete } from './agenda-repository'
import { concluirOcorrencia } from './agenda-service'
import { formatarData } from './agenda-model'
import { useAcaoAgenda } from './use-agenda'
import { mensagemDeErro } from '../../shared/lib/erros'
import { ExportarOcorrencia } from './ExportarOcorrencia'

export function OcorrenciaLinha({ ocorrencia, lembrete, contexto, editar }: { ocorrencia: OcorrenciaAgenda; lembrete: Lembrete; contexto: ContextoAlcateia; editar: () => void }) {
  const acao = useAcaoAgenda(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, () => concluirOcorrencia(lembrete, ocorrencia.data))
  const responsavel = contexto.membros.find((membro) => membro.id === ocorrencia.responsavelId && !membro.removido_at)?.apelido ?? 'Todos'
  return <li className="agenda-item" data-ocorrencia={ocorrencia.chave}>
    <div className="agenda-item-row">
      <button className="purchase-check" role="checkbox" aria-checked={acao.pendente} aria-disabled={acao.pendente} aria-label={`Concluir ${ocorrencia.titulo} em ${formatarData(ocorrencia.data)}`} onClick={() => acao.executar(undefined)}>{acao.pendente ? <Check size={24} aria-hidden="true" /> : <Circle size={24} aria-hidden="true" />}</button>
      <div className="shopping-item-copy"><strong>{ocorrencia.titulo}</strong><small className="muted"><time dateTime={ocorrencia.data}>{formatarData(ocorrencia.data)}</time> · {ocorrencia.horario ?? 'Dia inteiro'} · {responsavel}</small><small className="muted">{ocorrencia.recorrencia === 'semanal' ? 'Semanal' : ocorrencia.recorrencia === 'mensal' ? 'Mensal' : 'Uma vez'}{ocorrencia.fuso !== contexto.alcateia.fuso ? ` · ${ocorrencia.fuso}` : ''}</small></div>
      <button className="text-button" aria-label={`Editar ${ocorrencia.titulo}`} onClick={editar}>Editar</button>
      <ExportarOcorrencia ocorrencia={ocorrencia} />
    </div>
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </li>
}
