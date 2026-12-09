import { useState } from 'react'
import { House } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAutenticacao } from '../auth/auth-context'
import { encerrarContaExcluida } from './exclusao-service'
import { useAlcateia } from '../alcateia/use-alcateia'
import { queryClient } from '../../shared/lib/query-client'
import { mensagemDeErro } from '../../shared/lib/erros'
import { obterSupabase } from '../../shared/lib/supabase'
import { ExportarDados } from './ExportarDados'
import { ExcluirDados } from './ExcluirDados'

export function PrivacidadePage() {
  const { sessao } = useAutenticacao()
  const consulta = useAlcateia()
  const [exclusao, definirExclusao] = useState<'conta' | 'alcateia' | null>(null)
  const [mensagem, definirMensagem] = useState('')
  const contexto = consulta.data
  const ultimoAdmin = contexto?.vinculo.papel === 'admin' && contexto.membros.filter(membro => !membro.removido_at && membro.papel === 'admin').length === 1
  async function concluir() {
    const atual = await obterSupabase().auth.getSession()
    if (!sessao || atual.error || atual.data.session?.user.id !== sessao.user.id) return
    if (exclusao === 'conta') {
      await encerrarContaExcluida(sessao.user.id)
      definirMensagem('Sua conta foi excluída.')
    } else {
      await queryClient.cancelQueries({ queryKey: ['dados', sessao?.user.id] })
      queryClient.removeQueries({ queryKey: ['dados', sessao?.user.id] })
      queryClient.setQueryData(['alcateia', sessao?.user.id], null)
      definirMensagem('A Alcateia foi excluída. Sua conta continua disponível para criar ou entrar em outra casa.')
    }
    definirExclusao(null)
  }
  return <main className="privacy-layout">
    <header><Link className="brand" to={sessao ? '/comecar' : '/entrar'}><House size={24} aria-hidden="true" />alcateia.</Link><Link className="text-button" to={sessao ? '/comecar' : '/entrar'}>Voltar ao app</Link></header>
    <div className="privacy-intro"><span className="eyebrow">SUA CONTA, SEUS DADOS</span><h1>Privacidade e dados</h1><p className="muted">Saiba o que é compartilhado e gerencie sua participação.</p>{sessao && <a className="text-button" href="#meus-dados">Gerenciar meus dados</a>}</div>
    {mensagem && <p className="success-message" role="status">{mensagem}</p>}
    <div className="settings-stack">
      <section className="section-panel privacy-copy"><h2>O que fica na sua casa</h2><p>Usamos e-mail, nome ou apelido e os registros que você insere para organizar compras, agenda e finanças. Todos os membros da sua Alcateia podem ver e editar os dados domésticos; seu e-mail e sua senha não são exibidos aos demais membros.</p><p>Evite inserir informações médicas detalhadas ou outros dados íntimos em títulos e descrições. Administradores gerenciam convites, membros, configurações e exclusão da casa.</p></section>
      <section className="section-panel privacy-copy"><h2>Acesso e armazenamento</h2><p>Os dados são armazenados no Supabase, na região de São Paulo. O app usa armazenamento do navegador para manter sua sessão e os arquivos necessários à instalação. Dados domésticos consultados ficam em memória durante a sessão; não são salvos no cache persistente do PWA.</p><p>O Alcateia não inclui publicidade nem rastreamento publicitário. Quando alguém perde acesso à família, o servidor bloqueia novas consultas. Uma tela já carregada sem conexão pode continuar visível até o app voltar a se conectar.</p></section>
      <section className="section-panel privacy-copy"><h2>Exportação, correção e exclusão</h2><p>Você pode editar os registros domésticos no app e baixar uma cópia dos dados a que tem acesso. Excluir a conta remove o acesso e desvincula sua autoria dos registros compartilhados. O último administrador precisa promover outra pessoa ou excluir a Alcateia antes de apagar a própria conta.</p><p>Registros removidos são eliminados pelo processamento periódico em até 30 dias de operação normal. Conclusões da agenda continuam no histórico compartilhado até a exclusão da Alcateia. A exclusão de uma família apaga seu conteúdo ativo, preservando as contas individuais.</p><p>Cópias baixadas ficam sob o cuidado de quem as baixou. A retenção de backups ainda está em definição; não há promessa de remoção imediata dessas cópias.</p></section>
      <section className="section-panel privacy-copy"><h2>Versão em validação</h2><p>Antes de abrir o piloto ao público, serão informados o responsável legal pelo tratamento, seu canal de contato e os prazos confirmados de retenção e atendimento. Este aviso descreve o funcionamento atual e ainda não é o aviso jurídico final.</p></section>
      {sessao && <div id="meus-dados" className="settings-stack">
        <ExportarDados usuarioId={sessao.user.id} />
        <section className="section-panel privacy-copy"><h2>Exclusões definitivas</h2>
          {consulta.isPending ? <p role="status">Conferindo suas permissões…</p> : consulta.isError ? <><p role="alert">{mensagemDeErro(consulta.error)}</p><button className="button secondary" onClick={() => { void consulta.refetch() }}>Tentar novamente</button></> : <>
            {ultimoAdmin && <p>Você é o último administrador. Promova outra pessoa em <Link to="/alcateia">Nossa Alcateia</Link> ou exclua a casa antes de excluir sua conta.</p>}
            <div className="actions-row"><button className="button secondary danger-text" disabled={ultimoAdmin} onClick={() => definirExclusao('conta')}>Excluir minha conta</button>
              {contexto?.vinculo.papel === 'admin' && <button className="button secondary danger-text" onClick={() => definirExclusao('alcateia')}>Excluir esta Alcateia</button>}</div>
          </>}
        </section>
        {exclusao && <ExcluirDados key={`${sessao.user.id}-${exclusao}`} usuarioId={sessao.user.id} tipo={exclusao} familia={contexto?.alcateia ?? null} fechar={() => definirExclusao(null)} concluido={concluir} />}
      </div>}
    </div>
  </main>
}
