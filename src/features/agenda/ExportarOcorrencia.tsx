import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import type { OcorrenciaAgenda } from './agenda-types'
import { baixarCalendario } from './exportar-calendario'
import { formatarData } from './agenda-model'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'

export function ExportarOcorrencia({ ocorrencia }: { ocorrencia: OcorrenciaAgenda }) {
  const [aberto, definirAberto] = useState(false)
  const [erro, definirErro] = useState('')
  function exportar() {
    try { baixarCalendario(ocorrencia); definirAberto(false) } catch (falha) { definirErro(mensagemDeErro(falha)) }
  }
  return <><button className="icon-button" aria-label={`Exportar ${ocorrencia.titulo} em ${formatarData(ocorrencia.data)}`} onClick={() => { definirErro(''); definirAberto(true) }}><CalendarPlus size={19} aria-hidden="true" /></button>{aberto && <Confirmacao titulo="Levar para sua agenda" cancelar={() => definirAberto(false)} confirmar={exportar} pendente={false} rotulo="Baixar arquivo .ics"><p><strong>{ocorrencia.titulo}</strong><br />{formatarData(ocorrencia.data)} · {ocorrencia.horario ?? 'Dia inteiro'}</p><p>Abra o arquivo .ics em um calendário compatível. Esta é uma cópia só desta ocorrência. Alterações futuras no Alcateia não sincronizam automaticamente; confira antes de importar o mesmo arquivo novamente.</p>{ocorrencia.horario && <p className="form-note">Fuso original: {ocorrencia.fuso}. Seu calendário exibirá o horário no fuso configurado nele. Em horários repetidos por mudança de fuso, usamos a primeira ocorrência.</p>}{erro && <p role="alert" className="error-message">{erro}</p>}</Confirmacao>}</>
}
