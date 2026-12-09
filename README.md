# Alcateia

Hello World

PWA de gestão doméstica para casais e famílias: compras, lembretes, eventos e planejamento financeiro com sincronização em tempo real.

Status: planejamento e revisão pré-código aprovados; implementação ainda não iniciada nesta versão documental.

## Planejamento

- [Preparação: escopo, módulos, riscos e revisão](FEATURE-PREPARATION.md)
- [Plano canônico e micro-etapas](TASK-PLAN.md)
- [Arquitetura, dados, RLS e sincronização](docs/arquitetura.md)
- [Diagramas estruturais e casos de uso](docs/diagramas.md)
- [Pesquisa de referências e decisões](docs/referencias.md)
- [Critérios de aceitação e contratos QA/CAOS](docs/qualidade.md)
- [Fila mantida pelo QA](docs/qa/tasks.md)
- [Especificação original preservada](produto.md)

## Escopo confirmado

Uma Alcateia por conta, até cinco membros, convites somente por admins e dados domésticos compartilhados entre membros. Compras, agenda com exportação `.ics`, avisos visuais e planejamento financeiro em BRL. Push com app fechado, sincronização bidirecional de agenda, integração bancária e gravação offline ficam fora do MVP.

## Stack obrigatória

React 19, TypeScript strict, Vite, Tailwind CSS, TanStack Query, vite-plugin-pwa/Workbox, Supabase Auth/PostgreSQL/Realtime com RLS.

Os comandos de instalação e execução serão adicionados quando a base existir e tiver sido validada. Não há URL de aplicação ou testes funcionais aprovados nesta etapa.
