# TASK-PLAN v2 — Alcateia

project: Alcateia
plan_id: ALC-MVP
plan_version: 2
canonical_source: TASK-PLAN.md
status: in_progress
owner_role: planner
created_at: 2026-12-08 America/Sao_Paulo
updated_at: 2026-12-15 America/Sao_Paulo

## Feature Layer

feature_id: ALC-MVP
feature_title: PWA de coordenação doméstica
rationale: Reduzir compras duplicadas, compromissos esquecidos e incerteza financeira familiar.
priority: P0
goal: Entregar compras, agenda e finanças reais e isoladas, para até cinco membros.
scope_in: FEATURE-PREPARATION.md, escopo confirmado
scope_out: FEATURE-PREPARATION.md, exclusões
constraints: stack obrigatória; strict; RLS; commits atômicos; QA antes de CAOS
non_functional_requirements: docs/qualidade.md AC-09, AC-18 a AC-26
risks: FEATURE-PREPARATION.md seção 3
assumptions: regras propostas documentadas, sem backend falso
open_questions: hospedagem/SMTP/política Auth; informações legais e backup antes do piloto; retomada do QA independente
milestones: M0 planejamento; M1 base; M2 identidade; M3 compras; M4 agenda; M5 finanças; M6 operação; M7 qualidade
timebox: sem prazo fechado; medir primeira fatia antes de estimar calendário

## Pre-Implementation Gate

feature_preparation_path: FEATURE-PREPARATION.md
preimplementation_status: approved
entry_rule: apresentar plano, fechar revisão pré-código e dependências críticas antes de marcar tarefa ready.

## Execution Governance

mode: CODE-FIRST, NO-FICTION, ONE-TASK-ONLY
orchestration_mode: sequential_multi_agent
no_fiction_policy: nenhum teste, hash, URL ou aprovação inventados.
mock_policy: sem backend falso; dados sintéticos apenas em testes reais isolados.
placeholder_policy: pendências explícitas impedem etapa dependente; não produzir integração fictícia.
prompt_policy: antes de in_progress, registrar RESUME_FROM, arquivos, critério de pronto e verification_strategy no bloco da tarefa e anunciar micro-etapa no chat.
code_first_policy: tarefa de implementação não fecha só com documentos.
done_policy: dependências, implementação, revisão, verificações executadas, evidências, commit e sincronização documental completos.
commit_policy: primeiro Hello World já enviado; demais Conventional Commits pt-BR por etapa; não avançar sem commit validado.
sync_audit_policy: registro e blocos devem concordar; docs/ é wiki local canônica sanitizada.
rollback_policy: revert do commit frontend; banco forward-fix/restore ensaiado, nunca apagar dados para esconder falhas.
max_review_loops: 3
escalation_rule: após três ciclos, principal replaneja e explica causa/depêndencia; não aprova com testes vermelhos.

Correções derivadas de verificações: histórico de migrations alinhado ao ledger remoto (`docs/verificacoes/historico-migrations.md`); corrida de primeira leitura corrigida com teste reproduzível (`docs/verificacoes/revalidacao-inicial.md`); validação de fusos incompatíveis reforçada no frontend e banco (`docs/verificacoes/fusos-compativeis.md`). Cada correção tem commit próprio. Essas correções não encerram pendências de QA/compatibilidade.

## Dependências externas

- EXT-01: resolvida em 09/12/2026; projeto Alcateia dedicado criado e validado, ver docs/ambiente.md.
- EXT-02: hospedagem HTTPS e SMTP ainda não definidos; bloqueia T22/piloto, não regras puras.
- EXT-03: identidade do controlador, contato e retenção real dos backups pendentes; bloqueia piloto externo e aviso final.
- EXT-04: disponibilidade Safari/iOS físico ainda não verificada; bloqueia alegação de compatibilidade correspondente, registrar Manual pendente.

active_alarm_ids: []
alarm_note: não há mocks ou placeholders implementados. Dependências acima são fatos ausentes, não valores fictícios; cada handoff deve carregá-las quando relevante.

## Contratos sequenciais compartilhados

### Principal / planner

entry_criteria: requisitos disponíveis
output_artifacts: escopo, arquivos candidatos, critérios, riscos e testes no bloco
handoff_to: implementer
stop_conditions: escopo crítico indefinido

### Desenvolvimento / implementer

entry_criteria: G0 aprovado e dependências prontas
output_artifacts: código focado, verificação, revisão própria e commit atômico
handoff_to: reviewer, depois qa quando fluxo testável
stop_conditions: falha de build/teste, credencial/ambiente ausente ou alteração fora do escopo

### Reviewer / revisão técnica

entry_criteria: desenho ou diff concreto e verificável
output_artifacts: achados, severidade, verificação do contrato e gate
handoff_to: desenvolvimento se falha; qa se aprovado
stop_conditions: falta de evidência ou requisito contraditório

### QA

entry_criteria: URL real e versão validada; revisão do plano pode ocorrer antes, identificada como pré-código
output_artifacts: docs/qa/tasks.md mantido pelo QA, reprodução e regressão
handoff_to: desenvolvimento; CAOS só após G2
stop_conditions: indisponibilidade, vazamento ou cobertura crítica não executável

### CAOS

entry_criteria: G2 aprovado, zero tasks QA abertas, URL/hash e dados de teste
output_artifacts: sequências caóticas, impacto e severidade
handoff_to: qa para triagem, depois desenvolvimento e qa final
stop_conditions: serviço fora do teste afetado, corrupção ou ferramenta sem gesto necessário

### Docs sync

entry_criteria: resultado verificado
output_artifacts: planos/decisões/evidências sincronizados
handoff_to: principal para próxima micro-etapa
stop_conditions: evidência inexistente

## Verification Strategy

tests_required: yes para comportamento e segurança; documentação usa revisão e integridade de links
oracle: critérios AC-01 a AC-26 em docs/qualidade.md
test_levels: unit, integration, e2e, manual-check-needed
test_data_origin: contas/famílias sintéticas; nenhuma base de produção
negative_tests: RLS A/B, convites, concorrência, offline, sessão removida, precisão monetária
stop_on_failure: true
commands_planned: definidos por tarefa; scripts concretos serão criados no bootstrap
commands_run: ver docs/verificacoes/T01.md; somente checks e smoke da base executados
wiki_pages_to_read_before: produto.md, FEATURE-PREPARATION.md, docs/arquitetura.md, docs/qualidade.md
wiki_pages_to_update_after: TASK-PLAN.md, docs/arquitetura.md, docs/qa/tasks.md e README.md
wiki_facts_to_capture: decisões, contratos, evidências reais, limitações, próximo owner
wiki_do_not_store: segredos, sessões, dados pessoais reais, conteúdo de .env

## Task Register

| ID | Módulo | Micro-etapa | Prioridade | Estado | Dependências |
| --- | --- | --- | --- | --- | --- |
| T01 | M1 | Base React e validação | P0 | done | G0 |
| T02 | M1 | Tokens e navegação acessível | P1 | done | T06 |
| T03 | M2 | Ambiente Supabase dedicado | P0 | done | T01 |
| T04 | M2 | Identidade familiar e autorização | P0 | done | T03 |
| T05 | M2 | Convites e invariantes administrativas | P0 | done | T04 |
| T06 | M2 | Cliente e sessão autenticada | P0 | done | T01,T04 |
| T06E | M2 | Entrega de e-mail e redirects Auth | P0 | blocked | T06,EXT-02 |
| T07 | M2 | Onboarding familiar | P1 | done | T02,T05,T06 |
| T08 | M2 | Administração familiar | P1 | done | T07 |
| T09 | M3 | Persistência de compras | P0 | done | T05 |
| T10 | M3 | Sincronização e reconexão | P0 | done | T06,T09 |
| T11 | M3 | Listas e entrada rápida | P1 | done | T07,T09,T10 |
| T12 | M3 | Modo Compras e limpeza | P1 | done | T11 |
| T13 | M4 | Regras de agenda | P1 | done | T12 |
| T14 | M4 | Persistência de agenda | P0 | done | T13 |
| T15 | M4 | Agenda e avisos visuais | P1 | done | T14,T10 |
| T16 | M4 | Exportação de calendário | P2 | blocked | T15 |
| T17 | M5 | Regras financeiras | P0 | done | T12 |
| T18 | M5 | Persistência financeira | P0 | done | T17 |
| T19 | M5 | Fluxos financeiros | P1 | done | T18,T10 |
| T20 | M6 | PWA e cache privado | P0 | done | T15,T19 |
| T21 | M6 | Exportação e exclusão | P0 | done | T08,T19,T20 |
| T21A | M6 | Exportação autorizada | P0 | done | T08,T19,T20 |
| T21B | M6 | Exclusão e purga protegidas | P0 | done | T21A |
| T21C | M6 | Interface de privacidade e exclusão | P0 | done | T21B |
| T22 | M6 | Operação e piloto | P0 | in_progress | T20,T21,T06E |
| T23 | M7 | QA funcional e regressão | P0 | in_progress | T22 (G2 aprovado no escopo executável) |
| T24 | M7 | CAOS e triagem QA | P0 | blocked | Rodada publicada concluída, gestos físicos pendentes |
| T25 | M7 | Regressão final e entrega | P0 | blocked | T24 e dependências externas de G4 |

## Task Blocks

Os campos compartilhados de governança/contratos se aplicam a cada bloco; diferenças locais estão explícitas. Arquivos são candidatos planejados, não alegação de existência.

### T01

task_id: T01
title: Base React e validação
module: M1
priority: P0
status: done
owner_role: implementer
dependencies: G0
blocked_by: nenhum; G0 aprovado pelo QA
RESUME_FROM: commit 1adece3, G0 aprovado; criar somente base React/Vite/TypeScript/ESLint; pronto com typecheck, lint e build; sem backend simulado
scope_in: package.json, package-lock.json, tsconfig*, vite.config.ts, eslint.config.js, src/main.tsx
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: React 19 com strict, lint e build reproduzíveis; nenhum teste de negócio artificial
verification_strategy: typecheck, lint, build
commands_run: npm run typecheck; npm run lint; npm run build; git diff --check; MCP chrome-devtools new_page/evaluate_script/list_network_requests
test_artifacts: docs/verificacoes/T01.md
review_artifacts: docs/verificacoes/T01.md, revisão própria
code_artifacts: src/main.tsx, src/app/App.tsx, package.json, package-lock.json, tsconfig.json, vite.config.ts, eslint.config.js, index.html, public/favicon.svg
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: chore(base): configurar React e validações do projeto
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T02

task_id: T02
title: Tokens e navegação acessível
module: M1
priority: P1
status: done
owner_role: planner
dependencies: T06
blocked_by: nenhum
RESUME_FROM: estrutura autenticada validada; seções adicionais entram por módulo
scope_in: src/app/, src/shared/ui/, src/index.css
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Rotas principais, foco/teclado, estados vazios e responsividade de 320 a 1440px
verification_strategy: typecheck, lint, build; inspeção Chrome
commands_run: typecheck/lint/build; test:e2e; MCP DOM e viewport; inspeção visual capturas locais
test_artifacts: docs/verificacoes/T02.md, shell-mobile.png, shell-desktop.png
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(ui): criar navegação e tokens semânticos
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T03

task_id: T03
title: Ambiente Supabase dedicado
module: M2
priority: P0
status: done
owner_role: planner
dependencies: T01
blocked_by: nenhum
RESUME_FROM: projeto dedicado saudável e configuração verificada
scope_in: supabase/config.jsonc, .env.example, docs/ambiente.md
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Projeto escolhido, custos resolvidos, conexão de teste real e CLI fixada; nenhuma credencial privada versionada
verification_strategy: conectividade e leitura de metadados do projeto correto
commands_run: MCP criação, get_project, list_tables, SELECT; CLI init/config validate; typecheck, lint, build
test_artifacts: docs/verificacoes/T03.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: chore(supabase): configurar ambiente de desenvolvimento
active_alarm_ids: []
external_dependencies: EXT-01

### T04

task_id: T04
title: Identidade familiar e autorização
module: M2
priority: P0
status: done
owner_role: planner
dependencies: T03
blocked_by: nenhum
RESUME_FROM: identidade isolada validada no banco; seguir T05
scope_in: supabase/migrations/, supabase/tests/identidade*
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Perfis, família, vínculos, helpers e policies explícitas; negar acesso A/B e autoelevação
verification_strategy: integração SQL/RLS, schema e advisors
commands_run: migration; supabase/tests/identidade.sql; security advisors; typecheck, lint, build
test_artifacts: docs/verificacoes/T04.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(banco): criar identidade familiar com isolamento
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T05

task_id: T05
title: Convites e invariantes administrativas
module: M2
priority: P0
status: done
owner_role: planner
dependencies: T04
blocked_by: nenhum
RESUME_FROM: convites e papéis validados incluindo concorrência; seguir T06
scope_in: supabase/migrations/, supabase/tests/convites*
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Criar/entrar/convites/papéis com locks, rate limit, idempotência e proteção do último admin
verification_strategy: integração de corrida quinta vaga, convites e dois rebaixamentos
commands_run: convites.sql, identidade.sql, corridas em transações separadas, cleanup, advisors, typecheck/lint/build
test_artifacts: docs/verificacoes/T05.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(alcateia): proteger convites e administração
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T06

task_id: T06
title: Cliente e autenticação
module: M2
priority: P0
status: done
owner_role: planner
dependencies: T01,T04
blocked_by: nenhum no núcleo; e-mail desmembrado em T06E
RESUME_FROM: núcleo Auth validado; T06E obrigatório antes do piloto
scope_in: src/shared/lib/supabase.ts, src/features/auth/, src/app/providers*
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Um singleton e formulários Auth reais; login/logout/persistência e limpeza testados; entrega de e-mail validada em T06E
verification_strategy: typecheck, lint, build; integração Auth e E2E
commands_run: tipos Supabase; typecheck/lint/build; Chrome login/erro/persistência/logout duas abas e 375px
test_artifacts: docs/verificacoes/T06.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(auth): implementar autenticação e sessão
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T06E

task_id: T06E
title: Entrega de e-mail e redirects Auth
status: blocked
owner_role: planner
dependencies: T06, EXT-02
blocked_by: SMTP e URLs de retorno ainda não configurados
RESUME_FROM: configurar por meio autorizado; não desabilitar confirmação; resolver alerta de proteção de senhas vazadas desativada encontrado em T09
scope_in: configuração Auth/SMTP, confirmação/recuperação, política de senha
acceptance_criteria: confirmação pelo link real; recuperação redefine senha; redirects permitidos
verification_strategy: E2E com caixa de e-mail controlada; não inferir entrega de HTTP 200
commands_run: []
test_artifacts: []
agent_sequence: planner → implementer → reviewer → qa
required_approvals: configuração real e QA de e-mail
max_review_loops: 3
rollback_plan: restaurar configuração Auth anterior sem remover contas
active_alarm_ids: []
### T07

task_id: T07
title: Onboarding familiar
module: M2
priority: P1
status: done
owner_role: planner
dependencies: T02,T05,T06
blocked_by: []
RESUME_FROM: Concluída; seguir para T08.
scope_in: src/features/alcateia/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Criar família e aceitar convite com estados de erro e nenhum dado antes do vínculo
verification_strategy: typecheck, lint, build; E2E criação/entrada/retry
commands_run: typecheck; lint; build; Playwright 2/2; consulta SQL de integridade
test_artifacts: docs/verificacoes/T07.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(alcateia): implementar criação e entrada por convite
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T08

task_id: T08
title: Administração familiar
module: M2
priority: P1
status: done
owner_role: planner
dependencies: T07
blocked_by: []
RESUME_FROM: Implementação e revisão própria concluídas; entregar fatia M2 ao QA antes de T09.
scope_in: src/features/alcateia/, supabase/tests/admin*
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Configurar, convidar, promover, rebaixar, remover e sair com permissões reais
verification_strategy: typecheck, lint, build; E2E admin/membro/último admin
commands_run: typecheck; lint; build; E2E 3/3 e administração/conflito 2/2; inspeção visual
test_artifacts: docs/verificacoes/T08.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(alcateia): implementar gestão de membros
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T09

task_id: T09
title: Persistência de compras
module: M3
priority: P0
status: done
owner_role: planner
dependencies: T05
blocked_by: []
RESUME_FROM: Persistência aprovada nos testes de desenvolvimento; seguir para T10. QA independente pendente conforme docs/verificacoes/qa-interrompido.md.
scope_in: supabase/migrations/, supabase/tests/compras*
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Listas/itens/CAS/tombstones, FK composta, principal única e limpeza condicionada à versão
verification_strategy: integração RLS, concorrência e constraints
commands_run: migration MCP; compras.sql; duas transações paralelas; advisors; gerar tipos; typecheck; lint; build
test_artifacts: docs/verificacoes/T09.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(compras): persistir listas e itens com versão
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T10

task_id: T10
title: Sincronização e reconexão
module: M3
priority: P0
status: done
owner_role: planner
dependencies: T06,T09
blocked_by: []
RESUME_FROM: Sincronização validada no desenvolvimento; seguir T11. Medição p95 renderização fica no fluxo de compras T12/QA.
scope_in: src/shared/lib/, src/features/alcateia/hooks/, supabase/migrations/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Publicação só INSERT/UPDATE no projeto dedicado, filtros, cleanup, Query keys por sessão, revogação/reconexão
verification_strategy: integração dois clientes, hostil A/B, StrictMode e retorno à aba
commands_run: migration; catálogo publicação; typecheck; lint; build; E2E 5/5; Realtime 2/2; teste purga real
test_artifacts: docs/verificacoes/T10.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(realtime): sincronizar dados por alcateia
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T11

task_id: T11
title: Listas e entrada rápida
module: M3
priority: P1
status: done
owner_role: planner
dependencies: T07,T09,T10
blocked_by: []
RESUME_FROM: UI e contratos validados no desenvolvimento; seguir T12 para marcação/progresso/limpeza.
scope_in: src/features/compras/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Criar/fixar listas, adicionar/editar itens/quantidade/categoria, erro e envio idempotente
verification_strategy: typecheck, lint, build; unit validação e QA navegação
commands_run: migration default quantidade; gerar tipos; compras.sql; typecheck; lint; build; unit 18/18; E2E compras; inspeção visual
test_artifacts: docs/verificacoes/T11.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(compras): implementar listas e adição rápida
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T12

task_id: T12
title: Modo Compras e limpeza
module: M3
priority: P1
status: done
owner_role: planner
dependencies: T11
blocked_by: []
RESUME_FROM: Compras validadas nos testes de desenvolvimento; seguir T13. Revisão QA independente continua pendente.
scope_in: src/features/compras/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Marcar com autor, progresso, animação reduzível, ordenação estável e limpar sem apagar edição concorrente
verification_strategy: typecheck, lint, build; dois clientes, conflitos e foco
commands_run: typecheck; lint; build; unit 23/23; E2E completo 10/10; regressão modo após ajuste; amostras 2 e 5 usuários
test_artifacts: docs/verificacoes/T12.md; latencia-compras.json; latencia-cinco-usuarios.json; modo-compras-mobile.png
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(compras): adicionar modo compras e conclusão compartilhada
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T13

task_id: T13
title: Regras de agenda
module: M4
priority: P1
status: done
owner_role: planner
dependencies: T12
blocked_by: []
RESUME_FROM: Domínio puro validado; seguir T14 para persistência e invariantes SQL equivalentes.
scope_in: src/features/agenda/domain/, src/features/agenda/domain/*.test.ts
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Recorrência ancorada, mês curto/bissexto, encerramento, fuso e agrupamentos definidos
verification_strategy: testes puros de calendário + typecheck/lint/build
commands_run: typecheck; lint; build; unit 54/54 (31 agenda)
test_artifacts: docs/verificacoes/T13.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(agenda): definir recorrência e agrupamento por data
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T14

task_id: T14
title: Persistência de agenda
module: M4
priority: P0
status: done
owner_role: planner
dependencies: T13
blocked_by: nenhum
RESUME_FROM: persistência validada; alinhar histórico de migrations e seguir T15
scope_in: supabase/migrations/, supabase/tests/agenda*
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Lembretes/conclusões com RLS, FK e conclusão idempotente; eventos filtrados
verification_strategy: SQL, recorrência concorrente, remoção de responsável
commands_run: SQL agenda/identidade/convites; corrida de duas transações; typecheck; lint; 54 testes; build; 2 E2E administrativos
test_artifacts: docs/verificacoes/T14.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(agenda): persistir lembretes e ocorrências
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T15

task_id: T15
title: Agenda e avisos visuais
module: M4
priority: P1
status: done
owner_role: planner
dependencies: T14,T10
blocked_by: nenhum da implementação; QA independente permanece pendente em T23
RESUME_FROM: agenda validada pelo desenvolvimento; seguir T16 exportação .ics
scope_in: src/features/agenda/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Criar/editar/concluir/desfazer/encerrar série; agrupamentos e histórico recente
verification_strategy: typecheck, lint, build; unit e E2E agenda
commands_run: typecheck; lint; build; 59 testes unitários; 11 E2E; inspeção 320/375px
test_artifacts: docs/verificacoes/T15.md; agenda-mobile.png; revalidacao-inicial.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(agenda): implementar agenda doméstica e avisos
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T16

task_id: T16
title: Exportação de calendário
module: M4
priority: P2
status: blocked
owner_role: planner
dependencies: T15
blocked_by: EXT-04; importação manual em calendário externo ainda não executada
RESUME_FROM: código entregue e download/parser validados; executar checklist manual em docs/verificacoes/T16.md
scope_in: src/features/agenda/exportar-calendario.ts, horario-fuso.ts, ExportarOcorrencia.tsx, testes
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: .ics com UID, escapes e fuso válido; importação verificada sem prometer sincronização
verification_strategy: parser e importação manual + typecheck/lint/build
commands_run: typecheck; lint; build; 69 unitários; E2E agenda com download .ics e parser
test_artifacts: docs/verificacoes/T16.md; agenda-mobile.png
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(agenda): exportar eventos para calendário
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T17

task_id: T17
title: Regras financeiras
module: M5
priority: P0
status: done
owner_role: planner
dependencies: T12
blocked_by: nenhum
RESUME_FROM: regras exatas validadas; seguir T18 persistência financeira
scope_in: src/features/financas/, src/shared/lib/datas.ts, testes unitários
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Centavos exatos, parse pt-BR, totais independentes do filtro, orçamento sem divisão por zero
verification_strategy: unit limites/0,10+0,20/mês/status + typecheck/lint/build
commands_run: typecheck; lint; 108 testes unitários; build
test_artifacts: docs/verificacoes/T17.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(financas): calcular saldo e orçamento em centavos
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T18

task_id: T18
title: Persistência financeira
module: M5
priority: P0
status: done
owner_role: planner
dependencies: T17
blocked_by: nenhum da implementação; revisão HTTP de invariantes anteriores registrada para próxima correção de qualidade
RESUME_FROM: persistência financeira validada; completar revisão de concorrência HTTP e seguir T19
scope_in: supabase/migrations/, supabase/tests/financas*
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Transações/orçamentos com RLS, autoria imutável, limites e CAS
verification_strategy: SQL, REST negativo e concorrência
commands_run: SQL financeiro; REST negativo e Promise.all; typecheck; lint; 108 unitários; build; 12 E2E
test_artifacts: docs/verificacoes/T18.md; realtime-pronto.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: migração corretiva testada; restaurar apenas backup ensaiado se necessário
commit_planned: feat(financas): persistir lançamentos e orçamento
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T19

task_id: T19
title: Fluxos financeiros
module: M5
priority: P1
status: done
owner_role: docs_sync
dependencies: T18,T10
blocked_by: nenhum para implementação; validação independente integra T23
RESUME_FROM: interface mensal implementada e verificada; seguir T20 PWA
scope_in: src/features/financas/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Mês, lançamento, edição, exclusão lógica, pago/pendente, categorias e cards corretos
verification_strategy: typecheck, lint, build; unit e E2E dois clientes
commands_run: npm run typecheck; npm run lint; npm run build; npm test; Playwright financas.spec.ts; smoke e cobertura de estados; MCP Chrome navegação
test_artifacts: docs/verificacoes/T19.md, financas-desktop.png, financas-mobile.png
review_artifacts: docs/verificacoes/T19.md
code_artifacts: src/features/financas/, src/app/App.tsx, src/shared/ui/AppShell.tsx, src/index.css
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(financas): implementar planejamento mensal
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T20

task_id: T20
title: PWA e cache privado
module: M6
priority: P0
status: done
owner_role: docs_sync
dependencies: T15,T19
blocked_by: nenhum técnico local; HTTPS e dispositivos físicos permanecem gates do piloto
RESUME_FROM: PWA validado; seguir privacidade e operação sem antecipar aprovação QA
scope_in: src/pwa/, vite.config.ts, public/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Manifest/ícones, CacheFirst assets, NetworkFirst GET privado sem persistência, fallback e atualização segura
verification_strategy: build + Chrome SW/cache/offline/login A-B
commands_run: npm run typecheck; npm run lint; npm run build; npm test; npm audit; Playwright PWA e regressão por lotes; inspeção MCP Chrome
test_artifacts: docs/verificacoes/T20.md, docs/verificacoes/pwa-offline.png
review_artifacts: docs/verificacoes/T20.md
code_artifacts: src/pwa/, public/offline.html, public/icons/, vite.config.ts, src/shared/ui/EstadoPagina.tsx
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(pwa): adicionar instalação e fallback offline seguro
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T21

task_id: T21
title: Exportação e exclusão
module: M6
priority: P0
status: done
owner_role: planner
dependencies: T08,T19,T20
blocked_by: nenhum para recursos técnicos; aviso final e piloto dependem de EXT-03
RESUME_FROM: T21A–C concluídas; seguir operação, sem liberação automática de piloto
scope_in: src/features/privacidade/, supabase/functions/, supabase/migrations/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Exportação autorizada e exclusão idempotente com reautenticação e purga; sem segredo no cliente
verification_strategy: integração falha parcial/último admin/RLS + E2E
commands_run: typecheck/lint/build; unitários 115/115; E2E regressão 6/6; MCP chrome-devtools
test_artifacts: docs/verificacoes/T21A.md; docs/verificacoes/T21B.md; docs/verificacoes/T21C.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(privacidade): implementar exportação e exclusão de dados
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T21A

task_id: T21A
title: Exportação autorizada
module: M6
priority: P0
status: done
owner_role: implementer
dependencies: T08,T19,T20
blocked_by: nenhum
RESUME_FROM: concluída; seguir T21B
scope_in: src/features/privacidade/, supabase/migrations/, supabase/tests/exportacao.sql
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Snapshot consistente da conta e família corrente; sem segredos e sem truncamento REST
verification_strategy: SQL isolamento/anon/1001 itens; E2E download/offline; typecheck/lint/build
commands_run: migration e SQL rollback; E2E 2/2; typecheck; lint; build; unitários 115/115; MCP chrome-devtools
test_artifacts: docs/verificacoes/T21A.md; supabase/tests/exportacao.sql; tests/e2e/exportacao.spec.ts
review_artifacts: []
code_artifacts: src/features/privacidade/; supabase/migrations/20261209062250_exportar_dados_autorizados.sql
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(privacidade): exportar dados autorizados da família
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T21B

task_id: T21B
title: Exclusão e purga protegidas
module: M6
priority: P0
status: done
owner_role: implementer
dependencies: T21A
blocked_by: nenhum
RESUME_FROM: concluída; conectar UI em T21C
scope_in: supabase/functions/, supabase/migrations/, supabase/tests/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Reautenticação no servidor, exclusão atômica ou retomável, proteção do último admin e ausência de segredo cliente
verification_strategy: SQL invariantes e Edge Auth real com falhas/retries
commands_run: migration/SQL rollback; Edge deploy; HTTP real 2/2; Deno check/lint; typecheck; lint; build; unitários 115/115
test_artifacts: docs/verificacoes/T21B.md; supabase/tests/exclusao.sql; tests/e2e/exclusao-http.spec.ts
review_artifacts: docs/exclusao.md
code_artifacts: supabase/functions/excluir-dados/; supabase/migrations/20261209063334_proteger_exclusao_privacidade.sql
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(privacidade): proteger exclusão de conta e família
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T21C

task_id: T21C
title: Interface de privacidade e exclusão
module: M6
priority: P0
status: done
owner_role: implementer
dependencies: T21B
blocked_by: nenhum para UI; aviso jurídico final depende de EXT-03
RESUME_FROM: recursos técnicos concluídos; piloto e aviso jurídico final dependem de T22
scope_in: src/features/privacidade/, src/features/alcateia/, src/app/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Exportação e exclusão acessíveis, confirmações e estados claros; aviso factual; pendências legais explícitas antes do piloto
verification_strategy: E2E reautenticação/negação/exclusão/mobile, typecheck/lint/build
commands_run: typecheck/lint/build; unitários 115/115; E2E regressão 6/6; MCP chrome-devtools
test_artifacts: docs/verificacoes/T21A.md; docs/verificacoes/T21B.md; docs/verificacoes/T21C.md
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: feat(privacidade): adicionar controles de conta e dados
active_alarm_ids: []
external_dependencies: herdadas das dependências

### T22

task_id: T22
title: Operação e piloto
module: M6
priority: P0
status: in_progress
owner_role: planner
dependencies: T20,T21,T06E
blocked_by: hospedagem/SMTP e dados legais para piloto; CI independente em execução
RESUME_FROM: CI concluída local/remota em ffe85c2; resolver hospedagem/SMTP, dados legais e restauração; ver docs/verificacoes/T22-ci.md
scope_in: docs/operacao.md, .github/workflows/, configurações de hospedagem
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: HTTPS/SMTP e controlador reais, backup/restore testado, CI e URL de teste pronta
verification_strategy: CI, smoke remoto e restauração sintética
commands_run: []
test_artifacts: []
review_artifacts: docs/operacao.md; CI sem segredos, somente leitura, sem deploy ou migrations
code_artifacts: .github/workflows/qualidade.yml
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: chore(entrega): preparar operação e ambiente de validação
active_alarm_ids: []
external_dependencies: EXT-02, EXT-03

### T23

task_id: T23
title: QA funcional e regressão
module: M7
priority: P0
status: in_progress
owner_role: qa
dependencies: T22
blocked_by: dispositivos físicos, e-mail real, calendário externo e validações operacionais de T22 para fechamento global
RESUME_FROM: G2 aprovado pelo QA em 14/12 para o escopo executável após retestes de QA-04 a QA-07. Retomar pendências externas e regressão de eventuais achados do CAOS.
scope_in: docs/qa/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Todos AC aplicáveis testados, evidência real, zero tasks abertas, dispositivos não disponíveis explicitamente bloqueados
verification_strategy: MCP chrome-devtools + integração + regressão
commands_run: MCP chrome-devtools, Playwright com Chrome, Edge e WebKit, axe, testes de integração, npm run lint, npm test e npm run build
test_artifacts: docs/qa/producao-2026-12-14.md, docs/qa/integracao-producao-2026-12-14.md, docs/qa/webkit-2026-12-15.json
review_artifacts: docs/qa/tasks.md
code_artifacts: f8ba2d7, 7d9ee3d, efc7a1a, 2b624c2, 9629c49
agent_sequence: qa → implementer → qa → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: test(qa): registrar validação funcional do MVP
active_alarm_ids: []
external_dependencies: EXT-04; ambiente completo

### T24

task_id: T24
title: CAOS e triagem QA
module: M7
priority: P0
status: blocked
owner_role: planner
dependencies: T23
blocked_by: compatibilidade física ainda pendente para aprovação global
RESUME_FROM: CAOS e triagem de 15/12 concluídos na publicação 2b624c2. Sem defeitos confirmados. Validar gestos em aparelhos físicos quando disponíveis.
user_override: em 11/12/2026, usuário solicitou explicitamente "Executa o Caos" após informação de QA parcial; autorização específica para antecipar esta rodada, preservando triagem e regressão
scope_in: docs/qa/
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: rodada dirigida antecipada conforme autorização específica; toda falha reproduzida/triada pelo QA; aprovação global mantém dependência de T23
verification_strategy: MCP chrome-devtools; gestos físicos só se suportados
commands_run: Chrome isolado/Playwright após bloqueio MCP; roteiro exploratório CAOS; node docs/qa/triagem-caos.mjs; ESLint do roteiro QA
test_artifacts: docs/qa/caos-producao-2026-12-15.md, docs/qa/caos-producao-2026-12-15.json, docs/qa/caos-2026-12-11.md
review_artifacts: docs/qa/triagem-caos-producao-2026-12-15.json, docs/qa/triagem-caos-2026-12-11.md, docs/qa/tasks.md
code_artifacts: docs/qa/triagem-caos.mjs (roteiro de teste; sem alteração do produto)
agent_sequence: caos → qa → implementer → qa → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G2 QA funcional, zero tasks abertas
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: test(caos): registrar testes de robustez
active_alarm_ids: []
external_dependencies: EXT-04; ambiente completo

### T25

task_id: T25
title: Regressão final e entrega
module: M7
priority: P0
status: blocked
owner_role: planner
dependencies: T24
blocked_by: aparelhos físicos, entrega de e-mail, importação de calendário e pendências operacionais de T22
RESUME_FROM: completar os cenários externos antes de aprovar G4. Ver docs/pendencias-entrega.md.
scope_in: docs/qa/, README.md, TASK-PLAN.md
scope_out: outras features fora desta micro-etapa
forbidden_areas: projetos Supabase não escolhidos, dados reais, segredos no repositório
acceptance_criteria: Correções em commits próprios, QA final, gates passando e limitações reais informadas
verification_strategy: typecheck, lint, build, testes, QA final e smoke da URL
commands_run: []
test_artifacts: []
review_artifacts: []
code_artifacts: []
agent_sequence: planner → implementer → reviewer → tester → docs_sync
agent_contracts: contratos compartilhados acima e docs/qualidade.md
required_approvals: G0 e G1; QA do fluxo quando aplicável
max_review_loops: 3
escalation_rule: principal revisa causa e escopo; sem aprovação fictícia
exit_criteria: critério de aceite e verificações satisfeitos, commit isolado e docs sincronizados
rollback_plan: reverter commit da etapa e validar regressão
commit_planned: docs(entrega): registrar versão validada do Alcateia
active_alarm_ids: []
external_dependencies: EXT-04; ambiente completo

## Retomada de 11/12/2026

CI entregue e aprovada remotamente (ffe85c2 e 277180f). Purga agendada verificada. QA-01/02/03 corrigidos e retestados, incluindo criação pelo IP HTTP (32c06cd). A pedido explícito do usuário, CAOS dirigido antecipado e triagem QA foram concluídos sobre d243601 sem novo defeito confirmado; evidências em docs/qa/caos-2026-12-11.md e docs/qa/triagem-caos-2026-12-11.md. T23 e T24 continuam sem aprovação global: faltam cobertura restante, MCP disponível e dispositivos físicos. Próximos passos: completar cobertura QA/CAOS/compatibilidade e resolver redirects/hospedagem/SMTP, dados legais e backup/restauração de T22. Nenhuma pendência externa foi considerada resolvida pela CI ou pela rodada dirigida.
