import { criarIdentificador } from '../../shared/lib/identificadores'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { House, KeyRound, ArrowRight } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useAutenticacao } from '../auth/auth-context'
import { sair } from '../auth/auth-service'
import { useAlcateia } from './use-alcateia'
import { criarAlcateia, entrarComConvite, pareceConvite, validarConvite } from './alcateia-service'
import type { Convite } from './alcateia-service'
import { ConviteCard } from './ConviteCard'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'
import { queryClient } from '../../shared/lib/query-client'
import { ExportarDados } from '../privacidade/ExportarDados'

import { convitePendente, extrairCodigo, limparConvite } from './convite-pendente'

export function OnboardingPage({ conviteInicial = false }: { conviteInicial?: boolean }) {
  const { sessao } = useAutenticacao()
  const consulta = useAlcateia()
  const [entradaConcluida, definirEntradaConcluida] = useState(false)
  const [codigo, definirCodigo] = useState(() => convitePendente(sessao?.user.id))
  const [modo, definirModo] = useState<'criar' | 'entrar'>(conviteInicial || codigo ? 'entrar' : 'criar')
  const [verificacao, definirVerificacao] = useState<'valido' | 'indisponivel' | null>(null)
  const [nome, definirNome] = useState('')
  const [apelido, definirApelido] = useState(() => typeof sessao?.user.user_metadata.apelido === 'string' ? sessao.user.user_metadata.apelido : '')
  const [convite, definirConvite] = useState<Convite | null>(null)
  const [erroSaida, definirErroSaida] = useState('')
  const operacao = useRef({ payload: '', chave: '' })
  const enviando = useRef(false)
  const mutacao = useMutation({
    mutationFn: async () => {
      const payload = JSON.stringify([modo, nome.trim(), apelido.trim(), codigo.trim().toUpperCase()])
      if (operacao.current.payload !== payload) operacao.current = { payload, chave: criarIdentificador() }
      if (modo === 'criar') {
        if (pareceConvite(nome) && verificacao !== 'indisponivel') {
          if (await validarConvite(nome)) {
            definirCodigo(nome.trim().toUpperCase())
            definirModo('entrar')
            definirVerificacao('valido')
          } else definirVerificacao('indisponivel')
          return
        }
        const resultado = await criarAlcateia(nome, apelido, operacao.current.chave)
        definirConvite(resultado.convite)
      } else await entrarComConvite(extrairCodigo(codigo), apelido, operacao.current.chave)
      definirEntradaConcluida(true)
      limparConvite()
      await queryClient.invalidateQueries({ queryKey: ['alcateia', sessao?.user.id] })
    },
  })

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando.current) return
    enviando.current = true
    mutacao.mutate(undefined, { onSettled: () => { enviando.current = false } })
  }
  if (consulta.isPending) return <EstadoPagina titulo="Conferindo sua Alcateia…" />
  if (consulta.isError) return <EstadoPagina titulo="Não foi possível conferir seu acesso" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (consulta.data && !convite) return <Navigate to={conviteInicial && !entradaConcluida ? '/alcateia?trocar=1' : '/compras'} replace />
  return <main className="onboarding-layout"><header><Link className="brand" to="/comecar"><House size={24} aria-hidden="true" />alcateia.</Link><button className="text-button" onClick={() => { void sair().catch((erro: unknown) => definirErroSaida(mensagemDeErro(erro))) }}>Sair da conta</button></header>
    <div className="onboarding-content"><span className="eyebrow">COMEÇA COM VOCÊS</span><h1>{convite ? 'Sua Alcateia está pronta.' : 'Vamos organizar sua casa?'}</h1><p className="muted">{convite ? 'Convide quem divide o dia a dia com você.' : 'Crie um espaço para sua família ou entre com um convite.'}</p>
      {erroSaida && <p className="error-message" role="alert">{erroSaida}</p>}
      {convite ? <><ConviteCard convite={convite} /><Link className="button secondary" to="/alcateia?trocar=1">Entrar em outra alcateia</Link><Link className="button primary" to="/compras">Ir para as compras<ArrowRight size={18} aria-hidden="true" /></Link></> : <>
        <div className="choice-grid"><button aria-pressed={modo === 'criar'} disabled={mutacao.isPending} className={`choice ${modo === 'criar' ? 'selected' : ''}`} onClick={() => { definirModo('criar'); definirVerificacao(null); mutacao.reset() }}><House aria-hidden="true" /><strong>Criar minha Alcateia</strong><span>Um novo começo para a casa.</span></button><button aria-pressed={modo === 'entrar'} disabled={mutacao.isPending} className={`choice ${modo === 'entrar' ? 'selected' : ''}`} onClick={() => { definirModo('entrar'); definirVerificacao(null); mutacao.reset() }}><KeyRound aria-hidden="true" /><strong>Tenho um convite</strong><span>Minha família já está por aqui.</span></button></div>
        <form className="onboarding-form" onSubmit={enviar}>
          <label>Seu nome ou apelido<input required minLength={2} maxLength={60} autoComplete="nickname" value={apelido} disabled={mutacao.isPending} onChange={(evento) => definirApelido(evento.target.value)} /></label>
          {modo === 'criar' ? <label>Nome da Alcateia<input required minLength={2} maxLength={80} placeholder="Ex.: Casa do Ipê" value={nome} disabled={mutacao.isPending} onChange={(evento) => { definirVerificacao(null); definirNome(evento.target.value) }} /></label> : <label>Código de convite<input required minLength={10} maxLength={512} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="ALC-XXXXX-XXXXX" value={codigo} disabled={mutacao.isPending} onChange={(evento) => { definirVerificacao(null); definirCodigo(evento.target.value) }} /></label>}
          {verificacao === 'valido' && <p role="status">Convite válido! Confirme para entrar na Alcateia da sua família.</p>}
          {verificacao === 'indisponivel' && <p role="status">Parece um código, mas o convite está indisponível. Confira o texto ou confirme que este é o nome da sua casa.</p>}
          {mutacao.isError && <p role="alert" className="error-message">{mensagemDeErro(mutacao.error)}</p>}
          <button className="button primary" disabled={mutacao.isPending}>{mutacao.isPending ? 'Conectando sua casa…' : verificacao === 'valido' ? 'Entrar na alcateia' : verificacao === 'indisponivel' ? 'Usar como nome' : modo === 'criar' ? 'Criar Alcateia' : 'Entrar com convite'}<ArrowRight aria-hidden="true" size={18} /></button>
          <p className="form-note">Até cinco pessoas. Compras, agenda e finanças visíveis para todos os membros.</p>
        </form>
      </>}
      {sessao && <div className="account-export"><ExportarDados usuarioId={sessao.user.id} /></div>}
      <Link className="text-button" to="/privacidade">Privacidade e exclusão</Link>
    </div>
  </main>
}
