import { criarIdentificador } from '../../shared/lib/identificadores'
import { useRef, useState } from 'react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'
import { hojeNoFuso, MENOR_DATA, MAIOR_DATA } from '../../shared/lib/datas'
import { CATEGORIAS_FINANCEIRAS } from './financas-types'
import type { Transacao } from './financas-repository'
import { salvarTransacao, type FormularioFinanceiro } from './financas-service'
import { valorParaEdicao } from './dinheiro'
import { useAcaoFinanceira } from './use-financas'

interface Propriedades { contexto: ContextoAlcateia; mes: string; transacao?: Transacao; alterada: boolean; fechar: () => void }
export function FormularioTransacao({ contexto, mes, transacao, alterada, fechar }: Propriedades) {
  const [base] = useState(transacao)
  const hoje = hojeNoFuso(contexto.alcateia.fuso)
  const [entrada, definirEntrada] = useState<FormularioFinanceiro>({ tipo: base?.tipo ?? 'despesa', valor: base ? valorParaEdicao(base.valorCentavos) : '', descricao: base?.descricao ?? '', categoria: base?.categoria ?? 'outros', data: base?.data ?? (hoje.startsWith(mes) ? hoje : mes + '-01'), status: base?.status ?? 'pendente' })
  const formulario = useRef<HTMLFormElement>(null)
  const tentativa = useRef({ id: criarIdentificador(), payload: '' })
  const acao = useAcaoFinanceira(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, () => {
    const conteudo = JSON.stringify(entrada)
    if (tentativa.current.payload !== conteudo) tentativa.current = { id: criarIdentificador(), payload: conteudo }
    return salvarTransacao(contexto.alcateia.id, base?.id ?? tentativa.current.id, entrada, base)
  }, fechar)
  function alterar(campo: keyof FormularioFinanceiro, valor: string) { definirEntrada((anterior) => ({ ...anterior, [campo]: valor })) }
  return <Confirmacao titulo={base ? 'Editar lançamento' : 'Novo lançamento'} cancelar={fechar} confirmar={() => formulario.current?.requestSubmit()} pendente={acao.pendente} rotulo="Salvar lançamento">
    {alterada && <p role="alert" className="sync-banner">Este lançamento mudou enquanto você editava. Cancele e abra novamente para conferir a versão atual.</p>}
    <form ref={formulario} className="settings-form" onSubmit={(evento) => { evento.preventDefault(); acao.executar() }}>
      <fieldset disabled={acao.pendente} className="agenda-fields">
        <div className="item-fields"><label>Tipo<select value={entrada.tipo} onChange={(evento) => alterar('tipo', evento.target.value)}><option value="despesa">Despesa</option><option value="receita">Receita</option></select></label><label>Valor (R$)<input required inputMode="decimal" maxLength={20} value={entrada.valor} onChange={(evento) => alterar('valor', evento.target.value)} placeholder="0,00" aria-describedby="ajuda-valor" /></label></div>
        <p id="ajuda-valor" className="form-note">Use vírgula para os centavos. Ex.: 125,90.</p>
        <label>Descrição<input required maxLength={200} value={entrada.descricao} onChange={(evento) => alterar('descricao', evento.target.value)} placeholder="Ex.: Compra da semana" /></label>
        <label>Categoria<select value={entrada.categoria} onChange={(evento) => alterar('categoria', evento.target.value)}>{CATEGORIAS_FINANCEIRAS.map((categoria) => <option key={categoria.valor} value={categoria.valor}>{categoria.rotulo}</option>)}</select></label>
        <div className="item-fields"><label>Data<input required type="date" min={MENOR_DATA} max={MAIOR_DATA} value={entrada.data} onChange={(evento) => alterar('data', evento.target.value)} /></label><label>Status<select value={entrada.status} onChange={(evento) => alterar('status', evento.target.value)}><option value="pendente">Pendente</option><option value="pago">Pago</option></select></label></div>
        <p className="form-note">A data define o mês do lançamento. O autor é registrado automaticamente e permanece nas edições.</p>
      </fieldset><button hidden type="submit">Salvar</button>
    </form>
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </Confirmacao>
}
