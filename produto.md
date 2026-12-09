## Especificação do Produto: Alcateia (PWA de Gestão Doméstica)

### 1. Visão Geral e Proposta de Valor
O **Alcateia** é um PWA leve, rápido e *mobile-first* projetado para casais e famílias pequenas (2 a 5 membros) organizarem a rotina doméstica sem ruído de comunicação. Todas as ações sincronizam em tempo real entre os membros do mesmo núcleo familiar ("Alcateia").

* **Princípio de UX:** Interface limpa, sem poluição visual, pensada para uso rápido com uma mão só (ex.: marcar itens no corredor do supermercado ou lançar um gasto na fila do caixa).

---

### 2. Fluxo de Onboarding e Convite (Arquitetura Multi-Tenant Familiar)
Cada núcleo familiar é um tenant isolado (`alcateia_id`).

1. **Criação da Alcateia (Usuário Fundador):**
   * O primeiro usuário cria sua conta (e-mail/senha ou Magic Link) e informa seu nome/apelido e o nome da Alcateia (ex.: *"Casa Silva"*).
   * O sistema cria o registro em `alcateias`, vincula o usuário como `admin` em `membros_alcateia` e gera automaticamente um **código de convite único** curto e legível (ex.: `ALC-8492`, sem caracteres ambíguos como `0/O` ou `1/I`).
2. **Entrada por Código (Próximos Membros):**
   * Ao acessar a tela de cadastro/entrada, o novo usuário pode selecionar *"Tenho um código de convite"*.
   * Ao inserir o código válido e criar sua conta, uma *Database Function* (`RPC` com `SECURITY DEFINER` no Supabase) valida o código, verifica o limite de membros (máx. 5 por Alcateia) e insere o usuário diretamente na `alcateia` correspondente com papel `membro`.
   * **Regra de Segurança:** O usuário nunca enxerga dados de outras Alcateias. Toda tabela de negócio possui `alcateia_id` protegido por Row Level Security (RLS).
3. **Gestão de Convites:**
   * Dentro das configurações da Alcateia, qualquer membro pode copiar o código ou link direto de convite (`https://app.dominio/convite?codigo=ALC-8492`) com botão de compartilhamento nativo (`navigator.share` para WhatsApp).

---

### 3. Módulos Funcionais (Escopo do MVP)

#### Módulo 1: Lista de Compras (Foco em Tempo Real no Mercado)
* **Objetivo:** Permitir que duas ou mais pessoas adicionem itens ao longo da semana e risquem itens simultaneamente no supermercado sem comprar duplicado. Criar um 'Play' para o 'Modo Compras', que será ativo quando a família estiver no mercado e a cada item riscado da lista aparece uma animação de risco e o item vai para o fim da lista, dar uma Gamificada nisso.
* **Funcionalidades:**
  * Criação de listas (ex.: *"Mercado"*, *"Farmácia"*, *"Feira"*), com uma lista principal fixada por padrão.
  * Adição rápida de itens com campo único (*Enter* já salva e limpa o input), quantidade opcional e categoria simples (Hortifruti, Açougue, Limpeza, Mercearia, Outros).
  * **Sincronização Instantânea:** Ao marcar um item como `comprado`, ele move suavemente para a seção *"No carrinho / Concluídos"* na tela de todos os membros conectados em menos de 1 segundo, exibindo quem marcou.
  * Botão *"Limpar itens comprados"* para reiniciar a lista após finalizar a compra.

#### Módulo 2: Lembretes e Eventos Domésticos
* **Objetivo:** Alinhar compromissos da casa, contas a vencer, consultas, manutenção e tarefas pontuais.
* **Funcionalidades:**
  * Lista cronológica agrupada por **Hoje**, **Próximos 7 dias** e **Futuros** (mais limpa e leve que um calendário mensal complexo no mobile).
  * Campos essenciais: Título, Data, Hora (opcional), Responsável (um membro específico ou *"Todos"*), e flag de recorrência simples (Único, Semanal, Mensal).
  * Conclusão com um toque (checkbox) e histórico recente de tarefas concluídas.
  * Permissão de notificação push local / lembrete visual no topo do app para itens vencendo no dia.
  * Conectar com a agenda do celular.

#### Módulo 3: Planejamento Financeiro Doméstico
* **Objetivo:** Clareza sobre entradas, gastos fixos/variáveis da casa e saldo disponível do mês, *sem complexidade contábil*.
* **Funcionalidades:**
  * Visão mensal com seletor de mês/ano (`< Dezembro 2026 >`).
  * Cards de resumo no topo: **Receitas**, **Despesas**, **Saldo Previsto** e barra de progresso do orçamento mensal.
  * Lançamento rápido de transação: Tipo (`Receita` ou `Despesa`), Valor, Descrição, Categoria (Moradia, Mercado, Contas, Lazer, Saúde, Transporte, Outros), Data, Status (`Pago` / `Pendente`) e Autor (preenchido automaticamente com o usuário logado).
  * Filtro simples por status (`Todos`, `Pendentes`, `Pagos`) e quebra visual por categoria.
