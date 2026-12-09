import { usePwa } from './use-pwa'

export function PwaStatus() {
  const pwa = usePwa()
  if (!pwa.podeInstalar && !pwa.novaVersao && !pwa.mensagem) return null
  return <section className="pwa-notice" aria-label="Instalação e atualização">
    <div aria-live="polite">{pwa.novaVersao ? 'Uma nova versão do Alcateia está pronta.' : pwa.podeInstalar ? 'Tenha o Alcateia na tela inicial.' : ''}{pwa.mensagem && <p>{pwa.mensagem}</p>}</div>
    <div className="pwa-actions">{pwa.novaVersao ? <button className="button secondary" disabled={pwa.atualizando} onClick={() => { void pwa.atualizar() }}>{pwa.atualizando ? 'Atualizando…' : 'Atualizar agora'}</button> : pwa.podeInstalar && <button className="button secondary" onClick={() => { void pwa.instalar() }}>Instalar app</button>}{!pwa.novaVersao && <button className="text-button" onClick={pwa.dispensar}>Agora não</button>}</div>
  </section>
}
