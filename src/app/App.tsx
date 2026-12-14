import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '../features/auth/AuthProvider'
import { useAutenticacao } from '../features/auth/auth-context'
import { queryClient } from '../shared/lib/query-client'
import { ambienteConfigurado } from '../shared/lib/supabase'
import { PwaStatus } from '../pwa/PwaStatus'

const AlcateiaPage = lazy(() => import('../features/alcateia/AlcateiaPage').then((modulo) => ({ default: modulo.AlcateiaPage })))
const OnboardingPage = lazy(() => import('../features/alcateia/OnboardingPage').then((modulo) => ({ default: modulo.OnboardingPage })))

const AuthPage = lazy(() => import('../features/auth/AuthPage').then((modulo) => ({ default: modulo.AuthPage })))
const ComprasPage = lazy(() => import('../features/compras/ComprasPage').then((modulo) => ({ default: modulo.ComprasPage })))
const AgendaPage = lazy(() => import('../features/agenda/AgendaPage').then((modulo) => ({ default: modulo.AgendaPage })))
const FinancasPage = lazy(() => import('../features/financas/FinancasPage').then((modulo) => ({ default: modulo.FinancasPage })))
const PrivacidadePage = lazy(() => import('../features/privacidade/PrivacidadePage').then((modulo) => ({ default: modulo.PrivacidadePage })))

function RotasAutenticacao() {
  const { sessao, carregando, recuperacao, erro } = useAutenticacao()
  if (carregando) return <main className="simple-state"><p role="status">Conectando sua Alcateia…</p></main>
  if (erro) return <main className="simple-state"><p role="alert">{erro}</p><button className="button secondary" onClick={() => location.reload()}>Tentar novamente</button></main>
  if (recuperacao) return <AuthPage key="redefinir" modo="redefinir" />
  return <Routes>
    <Route path="/privacidade" element={<PrivacidadePage />} />
    <Route path="/entrar" element={sessao ? <Navigate to="/comecar" replace /> : <AuthPage key="entrar" modo="entrar" />} />
    <Route path="/cadastro" element={sessao ? <Navigate to="/comecar" replace /> : <AuthPage key="cadastro" modo="cadastro" />} />
    <Route path="/recuperar" element={<AuthPage key="recuperar" modo="recuperar" />} />
    <Route path="/redefinir-senha" element={sessao ? <AuthPage key="redefinir" modo="redefinir" /> : <Navigate to="/recuperar" replace />} />
    <Route path="/comecar" element={sessao ? <OnboardingPage /> : <Navigate to="/entrar" replace />} />
    <Route path="/convite" element={sessao ? <OnboardingPage conviteInicial /> : <AuthPage key="entrar-convite" modo="entrar" conviteInicial />} />
    <Route path="/alcateia" element={sessao ? <AlcateiaPage /> : <Navigate to="/entrar" replace />} />
    <Route path="/compras" element={sessao ? <ComprasPage /> : <Navigate to="/entrar" replace />} />
    <Route path="/agenda" element={sessao ? <AgendaPage /> : <Navigate to="/entrar" replace />} />
    <Route path="/financas" element={sessao ? <FinancasPage /> : <Navigate to="/entrar" replace />} />
    <Route path="*" element={<Navigate to={sessao ? '/comecar' : '/entrar'} replace />} />
  </Routes>
}

export function App() {
  if (!ambienteConfigurado) return <main className="simple-state"><h1>Alcateia</h1><p role="alert">O serviço ainda não está disponível neste endereço. Tente novamente mais tarde.</p></main>
  return <QueryClientProvider client={queryClient}><PwaStatus /><BrowserRouter><AuthProvider><Suspense fallback={<main className="simple-state"><p role="status">Carregando…</p></main>}><RotasAutenticacao /></Suspense></AuthProvider></BrowserRouter></QueryClientProvider>
}
