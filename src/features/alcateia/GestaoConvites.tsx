import { useState } from 'react'
import type { Convite } from './alcateia-service'
import { gerarConvite, revogarConvite } from './administracao-service'
import { useAcaoAlcateia } from './use-acao-alcateia'
import { ConviteCard } from './ConviteCard'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'

export function GestaoConvites({ familia, lotada }: { familia: string; lotada: boolean }) {
  const [convite, definirConvite] = useState<Convite | null>(null)
  const [revogando, definirRevogando] = useState(false)
  const [mensagem, definirMensagem] = useState('')
  const gerar = useAcaoAlcateia(() => gerarConvite(familia), (novo) => { definirConvite(novo); definirMensagem('Novo convite gerado. Os seus códigos anteriores foram desativados.') })
  const revogar = useAcaoAlcateia((id: string) => revogarConvite(familia, id), () => { definirConvite(null); definirRevogando(false); definirMensagem('Convite revogado.') })
  return <section className="section-panel" aria-labelledby="convites-titulo">
    <div className="section-heading"><h2 id="convites-titulo">Convide alguém</h2></div>
    <p className="muted">{lotada ? 'Sua Alcateia está completa, com cinco pessoas.' : 'Um código por pessoa, válido por 7 dias. Gerar um novo código desativa os convites anteriores que você gerou.'}</p>
    <div className="actions-row"><button className="button primary" disabled={lotada || gerar.pendente || revogar.pendente} onClick={() => gerar.executar(undefined)}>{gerar.pendente ? 'Gerando…' : 'Gerar novo convite'}</button>{convite && <button className="button secondary danger-text" onClick={() => definirRevogando(true)} disabled={gerar.pendente || revogar.pendente}>Revogar convite</button>}</div>
    {gerar.erro && <p role="alert" className="error-message">{mensagemDeErro(gerar.erro)}</p>}
    {mensagem && <p role="status" className="form-note">{mensagem}</p>}
    {convite && <ConviteCard key={convite.id} convite={convite} />}
    {revogando && convite && <Confirmacao titulo="Revogar este convite?" pendente={revogar.pendente} cancelar={() => definirRevogando(false)} confirmar={() => revogar.executar(convite.id)} rotulo="Revogar código"><p>Quem recebeu este código precisará de um novo convite. Membros que já entraram permanecem na Alcateia.</p>{revogar.erro && <p role="alert" className="error-message">{mensagemDeErro(revogar.erro)}</p>}</Confirmacao>}
  </section>
}
