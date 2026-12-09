import { useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'
import { baixarExportacao, exportarDados } from './exportacao-service'

export function ExportarDados({ usuarioId }: { usuarioId: string }) {
  const [aberto, definirAberto] = useState(false)
  const [mensagem, definirMensagem] = useState('')
  const controle = useRef<AbortController | null>(null)
  const enviando = useRef(false)
  useEffect(() => () => controle.current?.abort(), [usuarioId])
  const mutacao = useMutation({
    mutationFn: () => {
      controle.current = new AbortController()
      return exportarDados(usuarioId, controle.current.signal)
    },
    onSuccess: (arquivo) => {
      if (controle.current?.signal.aborted) return
      baixarExportacao(arquivo)
      definirAberto(false)
      definirMensagem('Arquivo preparado para download.')
    },
    onSettled: () => { enviando.current = false },
  })
  function confirmar() {
    if (enviando.current) return
    enviando.current = true
    mutacao.mutate()
  }
  return <section className="section-panel">
    <div className="section-heading"><h2>Uma cópia dos seus dados</h2></div>
    <p className="muted">Exporte sua conta e os dados compartilhados da Alcateia em um arquivo JSON.</p>
    <div className="actions-row"><button className="button secondary" onClick={() => { mutacao.reset(); definirMensagem(''); definirAberto(true) }}><Download size={18} aria-hidden="true" />Exportar meus dados</button></div>
    {mensagem && <p role="status" className="success-message">{mensagem}</p>}
    {aberto && <Confirmacao titulo="Exportar meus dados" cancelar={() => definirAberto(false)} confirmar={confirmar} pendente={mutacao.isPending} rotulo="Baixar arquivo">
      <p>O arquivo inclui seu e-mail, perfil e os registros familiares aos quais você tem acesso, inclusive histórico ainda disponível. Senhas, convites e e-mails de outras pessoas não são incluídos.</p>
      <p>Guarde o arquivo em um lugar seguro: ele pode conter informações financeiras e compromissos da família. Sem uma Alcateia, a cópia contém apenas os dados da sua conta.</p>
      {mutacao.error && <p role="alert" className="error-message">{mensagemDeErro(mutacao.error)}</p>}
    </Confirmacao>}
  </section>
}
