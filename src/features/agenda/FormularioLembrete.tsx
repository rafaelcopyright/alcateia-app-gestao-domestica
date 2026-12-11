import { criarIdentificador } from '../../shared/lib/identificadores'
import { useRef, useState } from 'react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'
import type { Lembrete, VersaoLembrete } from './agenda-repository'
import { criarLembrete, editarLembrete } from './agenda-service'
import { hojeNoFuso, MENOR_DATA, MAIOR_DATA } from '../../shared/lib/datas'
import { useAcaoAgenda } from './use-agenda'
import type { EntradaLembrete } from './agenda-model'

interface Propriedades { contexto: ContextoAlcateia; fechar: () => void; lembrete?: Lembrete; versao?: VersaoLembrete }
export function FormularioLembrete({ contexto, fechar, lembrete, versao }: Propriedades) {
  const [base] = useState(lembrete)
  const hoje = hojeNoFuso(contexto.alcateia.fuso)
  const [entrada, definirEntrada] = useState<EntradaLembrete>({ titulo: versao?.titulo ?? '', data: versao?.data_ancora ?? hoje, hora: versao?.hora?.slice(0, 5) ?? '', responsavel: versao?.responsavel_id ?? '', recorrencia: versao?.recorrencia ?? 'unico' })
  const [corte, definirCorte] = useState(hoje)
  const formulario = useRef<HTMLFormElement>(null)
  const tentativa = useRef({ id: criarIdentificador(), payload: '' })
  const acao = useAcaoAgenda(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, async () => {
    if (base) return editarLembrete(base, entrada, corte)
    const conteudo = JSON.stringify(entrada)
    if (tentativa.current.payload !== conteudo) tentativa.current = { id: criarIdentificador(), payload: conteudo }
    return criarLembrete(contexto.alcateia.id, tentativa.current.id, entrada)
  }, fechar)
  function alterar(campo: keyof EntradaLembrete, valor: string) { definirEntrada((anterior) => ({ ...anterior, [campo]: valor })) }
  return <Confirmacao titulo={base ? 'Editar lembrete' : 'Novo lembrete'} cancelar={fechar} confirmar={() => formulario.current?.requestSubmit()} pendente={acao.pendente} rotulo="Salvar lembrete">
    <form ref={formulario} className="settings-form" onSubmit={(evento) => { evento.preventDefault(); acao.executar(undefined) }}>
      <fieldset disabled={acao.pendente} className="agenda-fields">
        <label>Título<input required maxLength={120} value={entrada.titulo} onChange={(evento) => alterar('titulo', evento.target.value)} placeholder="Ex.: Trocar o filtro de água" /></label>
        <div className="item-fields"><label>Data<input type="date" required min={MENOR_DATA} max={MAIOR_DATA} value={entrada.data} onChange={(evento) => alterar('data', evento.target.value)} /></label><label>Hora <span className="optional">(opcional)</span><input type="time" value={entrada.hora} onChange={(evento) => alterar('hora', evento.target.value)} /></label></div>
        <label>Repetição<select value={entrada.recorrencia} onChange={(evento) => alterar('recorrencia', evento.target.value)}><option value="unico">Não repetir</option><option value="semanal">Toda semana</option><option value="mensal">Todo mês</option></select></label>
        {entrada.recorrencia !== 'unico' && <p className="form-note">A data define o início e o dia da repetição. Meses mais curtos usam o último dia e depois voltam ao dia original.</p>}
        <label>Responsável<select value={entrada.responsavel} onChange={(evento) => alterar('responsavel', evento.target.value)}><option value="">Todos</option>{contexto.membros.filter((membro) => !membro.removido_at).map((membro) => <option key={membro.id} value={membro.id}>{membro.apelido}</option>)}</select></label>
        {base && <><label>Aplicar mudanças a partir de<input type="date" required min={hoje} max={MAIOR_DATA} value={corte} onChange={(evento) => definirCorte(evento.target.value)} /></label><p className="form-note">Esta alteração substitui o planejamento a partir dessa data. Atrasados anteriores e conclusões já registradas ficam preservados. Para um evento sem repetição, escolha uma data igual ou posterior ao início da mudança.</p></>}
        <p className="form-note">Fuso: {contexto.alcateia.fuso}. Sem hora, o lembrete vale para o dia inteiro.</p>
      </fieldset>
      <button hidden type="submit">Salvar</button>
    </form>
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </Confirmacao>
}
