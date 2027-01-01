import { criarIdentificador } from '../../shared/lib/identificadores'
import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'
import { excluirDados, type PedidoExclusao } from './exclusao-service'

interface Propriedades { usuarioId: string; tipo: Exclude<PedidoExclusao['tipo'], 'troca'>; convite?: string; familia: { id: string; nome: string } | null; fechar: () => void; concluido: () => Promise<void> }
export function ExcluirDados({ usuarioId, tipo, familia, fechar, concluido, convite }: Propriedades) {
  const [confirmacao, definirConfirmacao] = useState('')
  const [senha, definirSenha] = useState('')
  const [erroValidacao, definirErroValidacao] = useState('')
  const [chave] = useState(() => criarIdentificador())
  const formulario = useRef<HTMLFormElement>(null)
  const enviando = useRef(false)
  const textoEsperado = tipo === 'conta' ? 'EXCLUIR MINHA CONTA' : familia?.nome ?? ''
  const mutacao = useMutation({
    mutationFn: () => excluirDados(usuarioId, { chave, ...(convite ? { tipo: 'troca' as const, convite } : { tipo }), familia: tipo === 'alcateia' ? familia?.id ?? null : null, confirmacao, senha }),
    onSuccess: async () => { definirSenha(''); await concluido() },
    onSettled: () => { enviando.current = false },
  })
  function enviar() {
    if (enviando.current) return
    definirErroValidacao('')
    if (confirmacao !== textoEsperado) { definirErroValidacao('Digite o texto exatamente como aparece abaixo.'); return }
    enviando.current = true
    mutacao.mutate()
  }
  return <Confirmacao titulo={convite ? 'Excluir a casa vazia e entrar em outra?' : tipo === 'conta' ? 'Excluir minha conta' : 'Excluir esta Alcateia'} cancelar={fechar} confirmar={() => formulario.current?.requestSubmit()} pendente={mutacao.isPending} rotulo={convite ? 'Excluir e entrar' : 'Excluir definitivamente'} destrutiva>
    <p>{convite ? `Você vai excluir “${familia?.nome}” e entrar na família do convite ${convite}. Sua conta será mantida. Se houver dados domésticos, outros membros ou o convite não funcionar, a troca será cancelada.` : tipo === 'conta' ? 'Seu acesso, perfil e vínculos serão apagados. Os registros compartilhados permanecem para a família, sem sua autoria vinculada. Revise antes informações pessoais que você escreveu em títulos ou descrições.' : `Todos os dados de compras, agenda e finanças de ${familia?.nome} serão apagados para todos os membros. As contas individuais continuarão existindo.`}</p>
    <p><strong>Esta ação não pode ser desfeita no app.</strong> Exporte os dados antes, se precisar de uma cópia.</p>
    <form className="settings-form" ref={formulario} onSubmit={(evento) => { evento.preventDefault(); enviar() }}>
      <label>Digite: {textoEsperado}<input required autoComplete="off" spellCheck={false} maxLength={80} value={confirmacao} disabled={mutacao.isPending} onChange={(evento) => definirConfirmacao(evento.target.value)} /></label>
      <label>Sua senha atual<input type="password" required autoComplete="current-password" maxLength={128} value={senha} disabled={mutacao.isPending} onChange={(evento) => definirSenha(evento.target.value)} /></label>
      <button hidden type="submit">Confirmar exclusão</button>
    </form>
    {(erroValidacao || mutacao.error) && <p className="error-message" role="alert">{erroValidacao || mensagemDeErro(mutacao.error)}</p>}
  </Confirmacao>
}
