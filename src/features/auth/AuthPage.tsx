import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, House } from 'lucide-react'
import { cadastrar, entrar, recuperarSenha, redefinirSenha } from './auth-service'
import { mensagemDeErro } from '../../shared/lib/erros'
import { useAutenticacao } from './auth-context'

import { ConfirmarEmail } from './ConfirmarEmail'

type Modo = 'entrar' | 'cadastro' | 'recuperar' | 'redefinir'
const titulos: Record<Modo, string> = { entrar: 'Bom ter você por aqui.', cadastro: 'A casa é de vocês.', recuperar: 'Vamos recuperar seu acesso.', redefinir: 'Escolha uma nova senha.' }

export function AuthPage({ modo, conviteInicial = false }: { modo: Modo; conviteInicial?: boolean }) {
  const [parametros] = useSearchParams()
  const comConvite = conviteInicial || parametros.get('convite') === '1'
  const [confirmacao, definirConfirmacao] = useState('')
  const [email, definirEmail] = useState('')
  const [senha, definirSenha] = useState('')
  const [apelido, definirApelido] = useState('')
  const [enviando, definirEnviando] = useState(false)
  const [erro, definirErro] = useState('')
  const [aviso, definirAviso] = useState('')
  const emAndamento = useRef(false)
  const navegar = useNavigate()
  const { encerrarRecuperacao } = useAutenticacao()

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (emAndamento.current) return
    emAndamento.current = true
    definirEnviando(true); definirErro(''); definirAviso('')
    try {
      if (modo === 'entrar') { await entrar(email, senha); navegar(comConvite ? '/convite' : '/comecar', { replace: true }) }
      if (modo === 'cadastro') {
        const sessao = await cadastrar(email, senha, apelido, comConvite)
        if (sessao) navegar(comConvite ? '/convite' : '/comecar', { replace: true })
        else definirConfirmacao(email.trim())
      }
      if (modo === 'recuperar') { await recuperarSenha(email); definirAviso('Se houver uma conta com este e-mail, você receberá um link para redefinir a senha.') }
      if (modo === 'redefinir') { await redefinirSenha(senha); encerrarRecuperacao(); navegar('/comecar', { replace: true }) }
      definirSenha('')
    } catch (falha) { definirErro(mensagemDeErro(falha)) }
    finally { emAndamento.current = false; definirEnviando(false) }
  }

  return <main className="auth-layout">
    <section className="auth-brand" aria-label="Alcateia">
      <Link className="brand" to="/entrar"><House aria-hidden="true" size={24} /> alcateia<span className="brand-dot">.</span></Link>
      <div className="brand-story"><span className="eyebrow">A VIDA ACONTECE EM CASA</span><p className="brand-title">Menos para lembrar.<br />Mais para viver juntos.</p><p>Compras, compromissos e finanças.<br />Um lugar para cuidar do que é de vocês.</p></div>
      <p className="brand-foot">Uma casa. Um time.</p>
    </section>
    <section className="auth-form-wrap" aria-labelledby="titulo-formulario">
      {confirmacao ? <ConfirmarEmail email={confirmacao} comConvite={comConvite} /> : <div className="auth-form"><span className="eyebrow">SUA ALCATEIA</span><h1 id="titulo-formulario">{titulos[modo]}</h1>
        <p className="muted">{modo === 'entrar' ? 'Entre para organizar o dia a dia da sua casa.' : modo === 'cadastro' ? 'Crie sua conta para começar ou entrar com um convite.' : 'Seu acesso é individual e protegido.'}</p>
        <form onSubmit={(evento) => { void enviar(evento) }}>
          {modo === 'cadastro' && <label>Como podemos chamar você?<input autoComplete="nickname" required minLength={2} maxLength={60} value={apelido} onChange={(evento) => definirApelido(evento.target.value)} /></label>}
          {modo !== 'redefinir' && <label>E-mail<input type="email" inputMode="email" autoComplete="email" required value={email} onChange={(evento) => definirEmail(evento.target.value)} /></label>}
          {modo !== 'recuperar' && <label>Senha<input type="password" autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} required minLength={8} maxLength={128} value={senha} onChange={(evento) => definirSenha(evento.target.value)} />{modo !== 'entrar' && <small>Use pelo menos 8 caracteres.</small>}</label>}
          {modo === 'entrar' && <Link className="forgot" to="/recuperar">Esqueci minha senha</Link>}
          {erro && <p role="alert" className="error-message">{erro}</p>}
          {aviso && <p role="status" className="success-message">{aviso}</p>}
          <button className="button primary" disabled={enviando} type="submit">{enviando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar na minha Alcateia' : modo === 'cadastro' ? 'Criar minha conta' : modo === 'recuperar' ? 'Enviar link de recuperação' : 'Salvar nova senha'}<ArrowRight aria-hidden="true" size={18} /></button>
        </form>
        <p className="auth-switch">{modo === 'entrar' ? <>Ainda não tem uma conta? <Link to={comConvite ? '/cadastro?convite=1' : '/cadastro'}>Comece aqui</Link></> : <Link to={comConvite ? '/convite' : '/entrar'}>Voltar para entrar</Link>}</p>
        <Link className="text-button" to="/privacidade">Privacidade e dados</Link>
      </div>}
    </section>
  </main>
}
