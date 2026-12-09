import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '../features/auth/AuthProvider'
import { useAutenticacao } from '../features/auth/auth-context'
import { sair } from '../features/auth/auth-service'
import { queryClient } from '../shared/lib/query-client'
import { ambienteConfigurado } from '../shared/lib/supabase'
import { mensagemDeErro } from '../shared/lib/erros'
import { useAlcateia } from '../features/alcateia/use-alcateia'
import { AlcateiaPage } from '../features/alcateia/AlcateiaPage'

const AuthPage = lazy(() => import('../features/auth/AuthPage').then((modulo) => ({ default: modulo.AuthPage })))

function ContaAutenticada() {
  const [erro, definirErro] = useState('')
  const consulta = useAlcateia()
  if (consulta.data) return <Navigate to="/alcateia" replace />
  return <main className="simple-state"><h1>Você entrou na Alcateia.</h1><p>Seu acesso está conectado com segurança.</p>{erro && <p role="alert">{erro}</p>}<button className="button secondary" onClick={() => { void sair().catch((falha: unknown) => definirErro(mensagemDeErro(falha))) }}>Sair da conta</button></main>
}

function RotasAutenticacao() {
  const { sessao, carregando, recuperacao, erro } = useAutenticacao()
  if (carregando) return <main className="simple-state" role="status">Conectando sua Alcateia…</main>
  if (erro) return <main className="simple-state" role="alert">{erro}<button className="button secondary" onClick={() => location.reload()}>Tentar novamente</button></main>
  if (recuperacao) return <AuthPage key="redefinir" modo="redefinir" />
  return <Routes>
    <Route path="/entrar" element={sessao ? <Navigate to="/comecar" replace /> : <AuthPage key="entrar" modo="entrar" />} />
    <Route path="/cadastro" element={sessao ? <Navigate to="/comecar" replace /> : <AuthPage key="cadastro" modo="cadastro" />} />
    <Route path="/recuperar" element={<AuthPage key="recuperar" modo="recuperar" />} />
    <Route path="/redefinir-senha" element={sessao ? <AuthPage key="redefinir" modo="redefinir" /> : <Navigate to="/recuperar" replace />} />
    <Route path="/comecar" element={sessao ? <ContaAutenticada /> : <Navigate to="/entrar" replace />} />
    <Route path="/alcateia" element={sessao ? <AlcateiaPage /> : <Navigate to="/entrar" replace />} />
    <Route path="*" element={<Navigate to={sessao ? '/comecar' : '/entrar'} replace />} />
  </Routes>
}

export function App() {
  if (!ambienteConfigurado) return <main className="simple-state" role="alert"><h1>Alcateia</h1><p>O serviço ainda não está disponível neste endereço. Tente novamente mais tarde.</p></main>
  return <QueryClientProvider client={queryClient}><BrowserRouter><AuthProvider><Suspense fallback={<main className="simple-state" role="status">Carregando…</main>}><RotasAutenticacao /></Suspense></AuthProvider></BrowserRouter></QueryClientProvider>
}
