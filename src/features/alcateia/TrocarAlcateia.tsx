import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { ExcluirDados } from '../privacidade/ExcluirDados'
import { mensagemDeErro } from '../../shared/lib/erros'
import { queryClient } from '../../shared/lib/query-client'
import { validarConvite } from './alcateia-service'
import { convitePendente, extrairCodigo, limparConvite } from './convite-pendente'
import type { ContextoAlcateia } from './alcateia-repository'

export function TrocarAlcateia({ contexto }: { contexto: ContextoAlcateia }) {
  const navegador = useNavigate()
  const [parametros, definirParametros] = useSearchParams()
  const usuario = contexto.vinculo.usuario_id
  const [texto, definirTexto] = useState(() => convitePendente(usuario ?? undefined))
  const individual = contexto.membros.length === 1 && contexto.vinculo.papel === 'admin'
  const outroAdmin = contexto.membros.some(membro => !membro.removido_at && membro.id !== contexto.vinculo.id && membro.papel === 'admin')
  const validacao = useMutation({
    mutationFn: async (codigo: string) => {
      if (!/^[A-Z0-9 -]{10,30}$/i.test(codigo) || !await validarConvite(codigo)) throw new Error('convite_indisponivel')
      return codigo
    },
  })

  async function concluir() {
    limparConvite()
    await queryClient.cancelQueries({ queryKey: ['dados', usuario] })
    queryClient.removeQueries({ queryKey: ['dados', usuario] })
    await queryClient.invalidateQueries({ queryKey: ['alcateia', usuario] })
    void navegador('/compras', { replace: true })
  }

  function cancelar() {
    validacao.reset()
    definirTexto('')
    limparConvite()
    definirParametros({}, { replace: true })
  }

  if (!usuario) return null
  if (parametros.get('trocar') !== '1') return <button className="button secondary" onClick={() => definirParametros({ trocar: '1' })}>Entrar em outra alcateia</button>
  return <section className="section-panel">
    <h2>Entrar em outra alcateia</h2>
    <p>Você está em <strong>{contexto.alcateia.nome}</strong>. Cada conta participa de uma casa por vez.</p>
    {individual ? <form className="settings-form" onSubmit={evento => {
      evento.preventDefault()
      if (!validacao.isPending) validacao.mutate(extrairCodigo(texto))
    }}>
      <p>Criou esta casa por engano? Confira o convite original. Você poderá revisar a exclusão da casa vazia antes de confirmar.</p>
      <label>Código ou link do convite<input required autoComplete="off" maxLength={512} value={texto} disabled={validacao.isPending} onChange={evento => { definirTexto(evento.target.value); validacao.reset() }} /></label>
      {validacao.isError && <p role="alert" className="error-message">{mensagemDeErro(validacao.error)}</p>}
      <button className="button primary" disabled={validacao.isPending}>{validacao.isPending ? 'Conferindo…' : 'Conferir convite'}</button>
    </form> : <p>{outroAdmin ? 'Guarde o convite original. Em Membros, escolha Sair da Alcateia e confirme. Depois, abra o convite. Os outros membros mantêm os dados.' : 'Antes de sair, torne outra pessoa administradora. Se só você permanece, exporte os dados e revise as opções em Privacidade e exclusão.'}</p>}
    <button className="text-button" disabled={validacao.isPending} onClick={cancelar}>Cancelar troca</button>
    {individual && validacao.data && <ExcluirDados tipo="alcateia" usuarioId={usuario} familia={contexto.alcateia} convite={validacao.data} fechar={validacao.reset} concluido={concluir} />}
  </section>
}
