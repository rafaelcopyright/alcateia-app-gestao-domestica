import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { confirmarCodigo, reenviarConfirmacao } from './auth-service'
import { mensagemDeErro } from '../../shared/lib/erros'

export function ConfirmarEmail({ email, comConvite }: { email: string; comConvite: boolean }) {
  const [codigo, definirCodigo] = useState('')
  const envio = useMutation({
    mutationFn: (acao: 'reenviar' | 'confirmar') => acao === 'reenviar'
      ? reenviarConfirmacao(email, comConvite) : confirmarCodigo(email, codigo),
  })
  return <div className="auth-form">
    <h1 id="titulo-formulario">Confira seu e-mail</h1>
    <p role="status">Abra a caixa de entrada de <strong className="break-all">{email}</strong> e use o link de confirmação para entrar na sua conta.</p>
    {comConvite && <p>Volte neste navegador para continuar com o convite. Em outro aparelho, abra o link original novamente.</p>}
    <form onSubmit={evento => { evento.preventDefault(); if (!envio.isPending) envio.mutate('confirmar') }}>
      <details><summary>Recebeu um código por e-mail?</summary>
        <label>Código de confirmação<input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}" required value={codigo} onChange={evento => definirCodigo(evento.target.value)} /></label>
        <button disabled={envio.isPending} className="button primary">Confirmar e entrar</button>
      </details>
      <p className="muted">Não chegou? Confira a pasta de spam.</p>
      <button type="button" className="button secondary" disabled={envio.isPending} onClick={() => envio.mutate('reenviar')}>{envio.isPending ? 'Aguarde…' : 'Reenviar e-mail'}</button>
      {envio.isSuccess && envio.variables === 'reenviar' && <p role="status">Reenvio solicitado. Use o e-mail mais recente.</p>}
      {envio.isError && <p className="error-message" role="alert">{mensagemDeErro(envio.error)}</p>}
      <Link className="text-button" to={comConvite ? '/convite' : '/entrar'}>Voltar para entrar</Link>
    </form>
  </div>
}
