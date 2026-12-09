import { useSyncExternalStore } from 'react'

function acompanharConexao(atualizar: () => void) {
  window.addEventListener('online', atualizar)
  window.addEventListener('offline', atualizar)
  return () => { window.removeEventListener('online', atualizar); window.removeEventListener('offline', atualizar) }
}

export function EstadoPagina({ titulo, mensagem, tentarNovamente }: { titulo: string; mensagem?: string; tentarNovamente?: () => void }) {
  const online = useSyncExternalStore(acompanharConexao, () => navigator.onLine)
  if (!online) return <div className="page-state" role="status"><h2>Sem conexão para carregar</h2><p className="muted">Estes dados ainda não foram carregados nesta sessão. Conecte-se à internet para continuar.</p></div>
  return <div className="page-state" role={tentarNovamente ? 'alert' : 'status'}><h2>{titulo}</h2>{mensagem && <p className="muted">{mensagem}</p>}{tentarNovamente && <button className="button secondary" onClick={tentarNovamente}>Tentar novamente</button>}</div>
}
