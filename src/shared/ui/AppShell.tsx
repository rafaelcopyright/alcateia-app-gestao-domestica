import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { House, LogOut, Users, WifiOff } from 'lucide-react'
import { sair } from '../../features/auth/auth-service'
import { mensagemDeErro } from '../lib/erros'
import type { ContextoAlcateia } from '../../features/alcateia/alcateia-repository'

export function AppShell({ contexto, titulo, descricao, children }: { contexto: ContextoAlcateia; titulo: string; descricao: string; children: ReactNode }) {
  const [erro, definirErro] = useState('')
  const [online, definirOnline] = useState(navigator.onLine)
  const [saindo, definirSaindo] = useState(false)
  useEffect(() => {
    const atualizar = () => definirOnline(navigator.onLine)
    window.addEventListener('online', atualizar); window.addEventListener('offline', atualizar)
    return () => { window.removeEventListener('online', atualizar); window.removeEventListener('offline', atualizar) }
  }, [])
  async function encerrarSessao() {
    definirSaindo(true)
    try { await sair() } catch (falha) { definirErro(mensagemDeErro(falha)); definirSaindo(false) }
  }
  return <div className="app-layout">
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <aside className="sidebar">
      <NavLink className="brand" to="/alcateia"><House aria-hidden="true" size={24} />alcateia.</NavLink>
      <div className="family-badge"><span className="avatar">{contexto.alcateia.nome.slice(0, 1).toUpperCase()}</span><div><strong>{contexto.alcateia.nome}</strong><small>Seu lugar de cuidar</small></div></div>
      <nav aria-label="Navegação principal">
        <NavLink to="/alcateia" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Users size={20} aria-hidden="true" /><span>Alcateia</span></NavLink>
      </nav>
      <div className="sidebar-foot"><span className="avatar small">{contexto.vinculo.apelido.slice(0, 1)}</span><div><strong>{contexto.vinculo.apelido}</strong><small>{contexto.vinculo.papel === 'admin' ? 'Administrador' : 'Membro'}</small></div><button aria-label="Sair da conta" className="icon-button" disabled={saindo} onClick={() => { void encerrarSessao() }}><LogOut aria-hidden="true" size={19} /></button></div>
    </aside>
    <main id="conteudo" className="app-main" tabIndex={-1}>
      <header className="page-header"><div><span className="eyebrow">{contexto.alcateia.nome}</span><h1>{titulo}</h1><p className="muted">{descricao}</p></div><span className="member-count"><Users size={16} aria-hidden="true" />{contexto.membros.filter((membro) => !membro.removido_at).length} em casa</span></header>
      {!online && <p role="status" className="offline-banner"><WifiOff size={18} aria-hidden="true" />Sem conexão. Os dados podem estar desatualizados. Conecte-se para salvar.</p>}
      {erro && <p role="alert" className="error-message">{erro}</p>}
      {children}
    </main>
  </div>
}
