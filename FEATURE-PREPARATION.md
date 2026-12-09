# Alcateia — preparação antes da implementação

feature_id: ALC-MVP
status: approved
owner_role: planner
last_updated: 2026-12-08 (America/Sao_Paulo)

## 1. Entendimento do problema e escopo

Casais e famílias de 2–5 pessoas precisam coordenar compras, compromissos e dinheiro doméstico sem mensagens dispersas, compras duplicadas ou planilhas difíceis de manter. Uma Alcateia pode iniciar com uma pessoa; o limite de cinco inclui administradores. Prioridades: navegação simples; rapidez e sincronização; segurança e privacidade.

Fonte: [produto.md](produto.md), instruções do usuário e confirmação expressa do escopo no chat em 08/12/2026. As decisões abaixo prevalecem sobre divergências do documento original, que fica preservado.

### Escopo confirmado

| Módulo | Entrada | Saída e comportamento |
| --- | --- | --- |
| Conta | E-mail, senha, apelido; confirmação e recuperação por e-mail | Sessão individual, saída segura e recuperação. E-mail/senha escolhido entre as alternativas permitidas pelo produto. |
| Alcateia | Nome, código de convite | Criar família e primeiro admin atomicamente; entrar como membro; uma família ativa por conta. |
| Administração | Nome/fuso, convite, membro e papel | Admin configura, gera/compartilha/revoga convite, promove/rebaixa admin, remove membro e exclui família. Impedir remoção/rebaixamento do último admin. |
| Compras | Listas, nome do item, quantidade opcional, categoria | Lista principal, criação rápida com Enter, autor da marcação, itens comprados no fim, limpeza dos comprados. |
| Modo Compras | Iniciar/encerrar modo, marcar item | Progresso da lista e animação curta de risco; sem pontuação competitiva. Preferência local por sessão; estado dos itens compartilhado. |
| Agenda | Título, data, hora opcional, responsável/Todos, recorrência | Atrasados, Hoje, Próximos 7 dias, Futuros; concluir ocorrência, histórico recente, aviso visual e exportação .ics. |
| Finanças | Tipo, valor, descrição, categoria, data, pago/pendente; teto mensal | Receitas, Despesas, Saldo Previsto, orçamento consumido, filtro de status e agrupamento por categoria. Autor automático. |
| Privacidade | Pedido autenticado de exportação/exclusão | Exportação dos dados autorizados, exclusão da conta e família conforme regras de retenção; aviso de privacidade acessível. |
| PWA | Instalação e conectividade | App instalável, assets em cache, sinalização offline, atualização controlada do service worker. |

Todos os membros veem e editam dados domésticos da família. Somente admins geram e compartilham convites. A inclusão nunca cria senha para outra pessoa: ela se cadastra e aceita o convite.

### Fora do MVP, confirmado ou delimitado

- Push com app fechado, sincronização bidirecional com calendário do celular; integração inicial é exportação .ics.
- Open Finance, conexão bancária, pagamentos, cartões/parcelas, investimentos, divisão de dívidas, moeda diferente de BRL e recorrência financeira automática.
- Chat, receitas culinárias, ranking, Presence/Broadcast, uploads, múltiplas Alcateias por conta e sincronização de gravações offline.
- Aplicativo nativo, widget de sistema e publicação nas lojas.
- Contas infantis e controles parentais precisam de definição específica antes de oferecer esse fluxo; o piloto proposto é com contas de adultos. Não coletar data de nascimento por conveniência.

### Regras concretas propostas

- Campos: apelido 2–60, família 2–80, títulos/itens 1–120, descrição financeira 1–200 caracteres após trim. Quantidade opcional decimal positiva até 9999,999; ausência exibida sem inventar quantidade.
- Convites aleatórios com 10 caracteres sem ambiguidade, agrupados para leitura; validade de 7 dias; revogáveis, uso único por convite. Novo convite por pessoa; o primeiro é criado com a família. Código não contém identidade nem papel admin.
- Entrada exige sessão confirmada. Validação do código, consumo e limite de membros são atômicos. Limite de tentativas no servidor, erro genérico e nenhum nome familiar revelado a usuário sem acesso.
- Listas com nomes distintos por família após normalização; uma principal ativa. Nomes de itens iguais são permitidos quando intencionais; retries usam idempotência para impedir duplicação acidental.
- Recorrência semanal/mensal ancorada na data original, nunca na data de conclusão. Dia 31 usa último dia dos meses curtos e volta a 31 quando possível. Cada ocorrência tem conclusão própria. Editar série cria nova vigência a partir de hoje ou data futura; preserva histórico e atrasados anteriores. Exportação .ics por ocorrência selecionada, sem sincronização automática.
- Sem hora = compromisso de dia inteiro. Fuso inicial America/Sao_Paulo, configurável por admin. Grupo Próximos 7 dias exclui Hoje; itens vencidos não desaparecem em Futuros.
- Finanças em centavos inteiros, valores positivos; tipo determina sinal. Data do lançamento define o mês. Saldo previsto = todas as receitas do mês − todas as despesas do mês, pagas e pendentes. Não é saldo bancário. Filtro muda a lista, não os cards; isso será explícito na tela.
- Orçamento mensal opcional positivo, definido por admin. Consumo = despesas totais do mês / orçamento; mostrar percentual real acima de 100%, sem divisão por zero. Sem orçamento = convite para definir, nunca 0% fictício.
- Offline: consultar somente dados já carregados na sessão, identificados como desatualizados; mutações bloqueadas. Abrir app offline sem sessão carregada mostra fallback claro. Gravação offline não é prometida.

### Pendências delimitadas

1. Organização/projeto Supabase dedicado e eventual custo: escolher com o usuário, sem reaproveitar projetos de terceiros. Bloqueia integração real, não pesquisa ou documentos.
2. Hospedagem HTTPS/domínio, SMTP transacional e responsáveis legais/contato: definir antes do piloto externo. Não publicar aviso com identidade fictícia.
3. Piloto com contas adultas: validar antes de abertura ao público; fluxo infantil não será implementado implicitamente.

## 2. Decomposição e dependências

| Ordem | Módulo | Dependência e resultado |
| --- | --- | --- |
| M0 | Preparação e qualidade | Git/GitHub, escopo, referências, arquitetura, plano, revisão pré-código. |
| M1 | Base/UX/PWA | M0 aprovado; React strict, tokens, navegação e estados; gates locais e CI. |
| M2 | Banco/Auth/Admin | M1 + Supabase dedicado; esquema/RLS testado antes de conectar UI; conta, convite e papéis. |
| M3 | Sincronização e Compras | M2; primeira fatia completa com dois usuários, conflitos e reconexão. |
| M4 | Agenda | M3; recorrência testada como regra pura, persistência e exportação. |
| M5 | Finanças | M3; cálculo exato, orçamento, filtros e mutações com versão. |
| M6 | Privacidade/PWA final | M2–M5; exclusão/exportação, cache e auditoria de acesso. |
| M7 | QA → CAOS → entrega | M6 e todos os testes obrigatórios; só liberar CAOS após aprovação QA. |

Etapas atômicas, arquivos candidatos, verificação e rollback estão em [TASK-PLAN.md](TASK-PLAN.md).

## 3. Viabilidade e riscos

| Risco | Impacto | Prevenção / contingência |
| --- | --- | --- |
| Vazamento entre famílias | Crítico | RLS, FKs compostas, autorização consultada no banco, testes com famílias A/B e REST direto. |
| DELETE no Realtime | Crítico | Exclusão lógica e publicação sem DELETE físico; tombstones acessíveis só à família; teste hostil de assinatura. |
| Convite adivinhável, último admin ou sexta entrada simultânea | Alto | Alta entropia, expiração/rate limit e locks transacionais na família. |
| Cache de dados financeiros em aparelho compartilhado | Alto | Cache persistente sem dados autenticados; Query em memória; limpar em logout, troca de sessão e perda de vínculo. |
| Duas edições sobrescreverem dados | Alto | Versão otimista, comandos idempotentes, feedback de conflito; nenhuma sobrescrita silenciosa. |
| Push/calendário além das APIs PWA | Médio | MVP confirmado com avisos visuais e .ics; nenhum agendamento local garantido com app fechado. |
| Recorrência/fuso e centavos incorretos | Alto | Regras explícitas, casos de virada de mês/ano e teste de arredondamento rejeitando precisão excessiva. |
| Projeto/SMTP/HTTPS indisponíveis | Alto | Gate de ambiente; sem backend simulado. Documentar dependência e retomar após provisão. |
| Escopo e validação em muitos dispositivos | Médio | Fatia Compras antes de expandir; Safari real separado de emulação Chrome; nenhuma promessa de prazo sem medir a primeira fatia. |
| Perda de dados por migração/exclusão | Alto | Migrações incrementais, backup/restauração ensaiados; exclusão com confirmação explícita e trabalho idempotente. |

Viável com a stack exigida. A meta de sincronização <1s será medida em conexão estável; não é garantia sob qualquer rede. Estimativa de calendário: ainda não estabelecida, pois ambiente e primeiro ciclo não foram medidos. Marcos dependem de aceitação, não de datas inventadas.

## 4. Arquitetura e dados

Monólito frontend modular com backend Supabase, sem servidor intermediário genérico. Regras compartilhadas puras nos domínios; RPCs para invariantes transacionais; Edge Function somente para operações administrativas Auth/exclusão que exigirem segredo. Detalhes e matriz de acesso: [arquitetura](docs/arquitetura.md). Diagramas: [estrutura e casos de uso](docs/diagramas.md).

Qualidades projetadas: funcionalidade rastreada a casos de uso; confiabilidade por transações e idempotência; usabilidade mobile-first; desempenho por carregamento modular e assinaturas filtradas; manutenção por contratos tipados e commits pequenos.

## 5. Estratégia de qualidade e testes

Plano completo em [qualidade](docs/qualidade.md). Gates: typecheck/lint/build/testes pertinentes por micro-etapa; RLS antes de usar dados reais; QA funcional e regressão; CAOS só com fila QA vazia/aprovada; QA final após triagem dos achados CAOS. Testes planejados não contam como executados.

Controle de versões: main iniciou com `9f75233` (`Hello World`); commits atômicos Conventional Commits pt-BR a cada etapa. Push normal, sem force push. Branches de desenvolvimento por módulo quando a base estiver pronta; mudanças em main somente após validação local, conforme fluxo definido na etapa. Lockfile versionado e dependências fixadas.

## 6. Revisão pré-código

Revisão do responsável técnico (Manual): identificadas e resolvidas no desenho as ambiguidades de convite, calendário/push, data de referência dos totais, meses curtos, último admin, cache entre sessões, exclusões Realtime e limites concorrentes. Confirmação de escopo recebida no chat. Revisão independente QA será registrada em `docs/qa/revisao-pre-codigo.md`.

- [x] Problema, escopo, entradas/saídas e exclusões definidos.
- [x] Requisitos originais rastreados a módulos e testes.
- [x] Regras e riscos técnicos documentados com contingências.
- [x] Arquitetura, entidades e matriz de permissões propostas.
- [x] Critérios de aceite, contratos QA/CAOS e versionamento definidos.
- [x] Revisão QA do plano e fechamento de achados críticos: PRE-01 a PRE-04 resolvidos após dois ciclos; ver [parecer](docs/qa/revisao-pre-codigo.md).
- [x] Plano e diagramas apresentados no chat antes da implementação.

O gate não equivale a aprovação do aplicativo. Sem app, não existem testes funcionais, visuais ou de desempenho executados.
