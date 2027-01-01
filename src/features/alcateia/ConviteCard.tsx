import { useState } from 'react'
import { Copy, Share2 } from 'lucide-react'
import type { Convite } from './alcateia-service'

export function ConviteCard({ convite }: { convite: Convite }) {
  const [mensagem, definirMensagem] = useState('')
  async function compartilhar() {
    const texto = `Venha para nossa Alcateia! Use o código ${convite.codigo} em ${location.origin}/convite#codigo=${encodeURIComponent(convite.codigo)}`
    try {
      if (navigator.share) { await navigator.share({ title: 'Convite para nossa Alcateia', text: texto }); return }
      await navigator.clipboard.writeText(texto)
      definirMensagem('Convite copiado.')
    } catch (erro) {
      if (erro instanceof DOMException && erro.name === 'AbortError') return
      definirMensagem('Não foi possível compartilhar. Você pode selecionar e copiar o código abaixo.')
    }
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(convite.codigo); definirMensagem('Código copiado.') }
    catch { definirMensagem('Selecione o código para copiar manualmente.') }
  }
  return <section className="invite-card" aria-label="Convite para um novo membro"><span className="eyebrow">CHAME ALGUÉM PARA SUA CASA</span><p className="invite-code">{convite.codigo}</p><p className="muted">Válido para uma pessoa até {new Date(convite.expiraEm).toLocaleDateString('pt-BR')}. Compartilhe somente com quem fará parte da sua Alcateia.</p><div className="actions-row"><button className="button secondary" onClick={() => { void copiar() }}><Copy size={17} aria-hidden="true" />Copiar código</button><button className="button primary" onClick={() => { void compartilhar() }}><Share2 size={17} aria-hidden="true" />Compartilhar</button></div>{mensagem && <p role="status" className="muted">{mensagem}</p>}</section>
}
