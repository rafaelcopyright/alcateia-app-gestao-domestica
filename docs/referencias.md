# Referências e decisões

Pesquisa realizada em 08/12/2026 (America/Sao_Paulo). Avaliações são relatos individuais, não auditorias nem prova de frequência. Algumas páginas são versões em cache; registrar a data do relato, sem extrapolar para o produto atual. Não foi feito teste prático dos concorrentes.

## Produto e features

| Referência | Evidência consultada | Decisão para Alcateia |
| --- | --- | --- |
| [AnyList — avaliações App Store](https://apps.apple.com/us/app/anylist-grocery-shopping-list/id522167641?platform=iphone&see-all=reviews) | Stmom26 (21/nov, ano não exposto) elogia compartilhamento e marcação para evitar compra duplicada. SmileyMLM (11/nov) elogia sincronização confiável e múltiplas listas. Cassblast (18/ago) valoriza controles previsíveis. | Marcação com um toque, autor visível, múltiplas listas e ação rápida sempre no mesmo lugar; medir sincronização entre dois clientes. |
| [AnyList — mesma página](https://apps.apple.com/us/app/anylist-grocery-shopping-list/id522167641?platform=iphone&see-all=reviews) | ronkiers relata problema de permanência no relógio e depois corrige avaliação após orientação de configuração. A página mostra data relativa, não data absoluta. | Não confundir suspensão do sistema com persistência perdida; testar retorno de aba e explicar conectividade. Não trazer relógio/widget ao MVP. |
| [Cozi — Google Play](https://play.google.com/store/apps/details?hl=en&id=com.cozi.androidfree) | Leah Schaefer (07/08/2026) relata benefício contínuo de listas e organização familiar. B Posey (15/05/2026) reclama de widget vazio. Cindy Conley (07/08/2026) relata que outros familiares deixaram de conseguir adicionar itens; desenvolvedor reconhece comportamento esperado e pede investigação. | Organização familiar unificada, mas com contas individuais; testar permissões de membro comum após cada release. Retomar app sem tela vazia; widget fora do escopo. |
| [Honeydue — Google Play](https://play.google.com/store/apps/details?gl=US&hl=en&id=com.honeydue.honeydue) | Página aberta trouxe snapshot de 2025. Jamie Berger (06/02/2025) relata sincronização bancária incompleta e dificuldade de visão mensal. Michael Broadway (23/02/2025) elogia registro por categoria. NT Schreiner (16/03/2025) pede fim da recorrência de contas. | Lançamentos manuais confiáveis, categorias simples e totais mensais transparentes. Sem integração bancária. Agenda recorrente com encerramento explícito; não criar geração infinita de transações. |

O conjunto combina referência de lista especializada, organizador familiar e finanças de casal. Modo Compras gamificado é requisito do usuário: progresso discreto e animação curta, sem competição ou estímulos que atrasem a compra. Onboarding por convite e administração seguem o produto, com segurança revista; não copiar senha familiar compartilhada de concorrentes.

## Fontes técnicas verificadas

- [Supabase changelog](https://supabase.com/changelog.md): consultar novamente ao implementar; mudanças relevantes incluem CLI e permissões de exposição de tabelas.
- [CLI v3](https://supabase.com/changelog/supabase-cli-v3): alvo local por padrão e revisão de comandos/configuração. Fixar versão e ler `--help`, não assumir flags antigas.
- [Exposição explícita de tabelas](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically): migrations devem tratar GRANT mínimo e RLS separadamente.
- [Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes): filtros e publicação; RLS não protege eventos DELETE como INSERT/UPDATE. A página atual informa filtragem DELETE com FULL, mas `old` sob RLS continua limitado; não basear isolamento nessa hipótese. Decisão: exclusão lógica e publicação INSERT/UPDATE em projeto dedicado.
- [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security): isolamento e política por operação; documentação também consultada pelo MCP Supabase search_docs. Helpers privilegiados devem ser restritos.
- [Workbox strategies](https://developer.chrome.com/docs/workbox/modules/workbox-strategies): NetworkFirst tenta rede e usa cache; CacheFirst prioriza cache. Dados autenticados precisam de bloqueio explícito de persistência, não uma rota genérica para toda URL Supabase.
- [Vite PWA](https://vite-pwa-org.netlify.app/workbox/generate-sw.html): integração Workbox. Configuração final deve ser inspecionada no build, sem assumir que manifest sozinho basta.
- [WebKit — Web Push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/): suporte em web apps adicionados à tela inicial e permissão por interação; não equivale a agendamento local garantido. MVP confirmado usa avisos no app.
- [LGPD — texto oficial](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm): princípios, direitos e medidas de segurança orientam minimização, exportação/exclusão e governança. Aplicação concreta e informações do controlador serão fechadas antes do piloto, sem alegação de conformidade automática.

## Decisões registradas

| ID | Decisão | Motivo e custo aceito |
| --- | --- | --- |
| ADR-001 | Frontend modular e Supabase direto com RPCs delimitadas | Stack obrigatória e baixa operação; autorização no banco é obrigatória. |
| ADR-002 | Uma conta/Alcateia, até cinco membros | Confirmado pelo usuário; dispensa seletor multi-organização. |
| ADR-003 | Convites somente admin, expiram e são consumidos | Confirmação do usuário + prevenção de ingresso indevido; é necessário novo convite por pessoa. |
| ADR-004 | Dados compartilhados editáveis por todos | Confirmado; finanças privadas individuais fora do MVP. |
| ADR-005 | Exclusão lógica e sem DELETE na publicação | Evitar vazamento em eventos de exclusão; exige purga/retencão documentadas. |
| ADR-006 | Sem persistência offline de dados privados | Evitar cache cruzado entre sessões; sem edição offline no MVP. |
| ADR-007 | .ics e aviso visual | Confirmado; sem promessa de atualização bidirecional ou push fechado. |
| ADR-008 | Centavos e saldo previsto explícito | Exatidão e compreensão; sem alegar saldo bancário. |
| ADR-009 | Wiki local em docs/, sem upload de design | Conhecimento durável sanitizado; GitHub explicitamente autorizado pelo usuário. |

Revisão de UX/arquitetura feita pelo responsável técnico (Manual), com papéis de produto, implementação e planejamento; não implica que um conselho de subagentes tenha sido executado. QA independente revisará o plano. Figma/Stitch não são necessários para esta fase.
