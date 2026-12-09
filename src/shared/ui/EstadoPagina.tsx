export function EstadoPagina({ titulo, mensagem, tentarNovamente }: { titulo: string; mensagem?: string; tentarNovamente?: () => void }) {
  return <div className="page-state" role={tentarNovamente ? 'alert' : 'status'}><h2>{titulo}</h2>{mensagem && <p className="muted">{mensagem}</p>}{tentarNovamente && <button className="button secondary" onClick={tentarNovamente}>Tentar novamente</button>}</div>
}
