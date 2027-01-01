const mensagens: Record<string, string> = {
  navegador_incompativel: 'Este navegador não oferece os recursos necessários. Atualize-o ou use outro navegador.',
  senha_incorreta: 'A senha não confere. Verifique sua senha atual.',
  confirmacao_invalida: 'A confirmação não confere com os dados atuais. Feche e abra novamente para conferir.',
  falha_exclusao: 'Não foi possível confirmar a exclusão. Tente novamente; a mesma solicitação não será duplicada.',
  valor_invalido: 'Informe um valor de R$ 0,01 a R$ 999.999.999,99, usando vírgula e até duas casas decimais.',
  descricao_invalida: 'Use uma descrição entre 1 e 200 caracteres.',
  mes_invalido: 'Escolha um mês válido entre 1900 e 9999.',
  tipo_financeiro_invalido: 'Escolha Receita ou Despesa.',
  status_financeiro_invalido: 'Escolha Pago ou Pendente.',
  horario_inexistente: 'Esse horário não existe nessa data e fuso por uma mudança de relógio. Edite o horário antes de exportar.',
  data_exportacao_invalida: 'Essa data fica fora do intervalo aceito pelo calendário após a conversão de fuso.',
  titulo_invalido: 'Use um título entre 1 e 120 caracteres.',
  data_invalida: 'Informe uma data válida entre 1900 e 9999.',
  horario_invalido: 'Informe uma hora válida no formato hora e minuto.',
  recorrencia_invalida: 'Escolha uma repetição disponível.',
  responsavel_invalido: 'Escolha um membro ativo da Alcateia ou Todos.',
  corte_invalido: 'A data da mudança deve ser hoje ou posterior, no fuso da casa.',
  data_antes_corte: 'O evento sem repetição deve ocorrer na data da mudança ou depois.',
  serie_encerrada: 'Estenda a data de encerramento antes de editar este lembrete.',
  lembrete_indisponivel: 'Este lembrete não está mais disponível. Atualize a agenda.',
  ocorrencia_indisponivel: 'Esta ocorrência mudou ou foi encerrada. Atualize a agenda.',
  conflito: 'Outra pessoa alterou este registro. Recarregue os dados antes de tentar novamente.',
  sem_permissao: 'Você não tem permissão para realizar esta ação.',
  nao_autenticado: 'Entre novamente para continuar.',
  ultimo_admin: 'A Alcateia precisa de pelo menos um administrador. Promova outra pessoa primeiro.',
  casa_nao_vazia: 'Esta casa tem dados ou histórico de membros. A troca foi cancelada. Revise a casa e exporte seus dados antes de decidir como sair.',
  convite_indisponivel: 'Este convite não está disponível. Peça um novo código ao administrador.',
  limite_de_tentativas: 'Muitas tentativas. Aguarde 15 minutos antes de tentar novamente.',
  ja_possui_alcateia: 'Sua conta já pertence a uma Alcateia.',
  alcateia_lotada: 'Sua Alcateia já tem cinco membros.',
  chave_reutilizada: 'Os dados desta tentativa mudaram. Inicie uma nova tentativa.',
  vinculo_encerrado: 'Seu vínculo com esta Alcateia foi encerrado.',
  apelido_invalido: 'Use um apelido entre 2 e 60 caracteres.',
  nome_invalido: 'Use um nome entre 2 e 80 caracteres.',
  entrada_invalida: 'Confira os campos informados. O nome precisa ter de 2 a 80 caracteres e o fuso deve ser válido.',
  offline: 'Você está sem conexão. Conecte-se para salvar alterações.',
  nome_lista_invalido: 'Use um nome de lista entre 1 e 80 caracteres.',
  nome_lista_duplicado: 'Já existe uma lista com esse nome. Escolha outro nome.',
  lista_indisponivel: 'Esta lista não está mais disponível. Atualize suas listas.',
  ultima_lista: 'Mantenha pelo menos uma lista. Crie outra antes de excluir esta.',
  nome_item_invalido: 'Use um nome de item entre 1 e 120 caracteres.',
  quantidade_invalida: 'Informe uma quantidade maior que zero, até 9.999,999, com no máximo três casas decimais.',
  categoria_invalida: 'Escolha uma das categorias disponíveis.',
}

export function mensagemDeErro(erro: unknown): string {
  const descricao = erro instanceof Error ? erro.message :
    typeof erro === 'object' && erro !== null && 'message' in erro ? String(erro.message) : ''
  if (mensagens[descricao]) return mensagens[descricao]
  if (/Invalid login credentials/i.test(descricao)) return 'E-mail ou senha incorretos.'
  if (/token has expired|otp_expired|invalid otp/i.test(descricao)) return 'Código inválido ou vencido. Solicite outro e-mail.'
  if (/Email not confirmed/i.test(descricao)) return 'Confirme seu e-mail antes de entrar.'
  if (/rate limit|too many requests/i.test(descricao)) return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
  if (/password/i.test(descricao)) return 'Confira a senha. Ela deve ter pelo menos 8 caracteres.'
  if (/fetch|network/i.test(descricao)) return 'Não foi possível conectar. Confira sua conexão e tente novamente.'
  return 'Não foi possível concluir. Tente novamente em alguns instantes.'
}

export function exigirConexao() {
  if (!navigator.onLine) throw new Error('offline')
}
