# Alcateia

PWA de gestão doméstica para casais e famílias: compras, lembretes, eventos e planejamento financeiro com sincronização em tempo real.

Status: desenvolvimento em andamento. Supabase dedicado, autenticação, convites/administração, compras, agenda/.ics, finanças, PWA e controles de privacidade implementados. Exportação JSON, exclusão reautenticada e purga estão conectadas ao backend real. Importação manual do .ics em calendários externos, QA independente e liberação para piloto pendentes.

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

## Executar o aplicativo local

Requer Node.js 22.12 ou superior (validado com Node 24.13.1 e npm 11.8.0).

```sh
npm ci
# Configure .env.local conforme .env.example com o projeto de desenvolvimento.
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

O servidor de desenvolvimento usa apenas localhost. Migrações versionadas em supabase/migrations/; configuração em [ambiente](docs/ambiente.md). E2E exige contas sintéticas reais em .qa/credentials.json (ignorado) e preview em 127.0.0.1:4173. Não executar scripts de reset de fixtures em produção.

Para verificar o PWA, rode build e preview; o service worker não é registrado em modo dev. Uma versão nova pede atualização na interface. O navegador deve ter conexão ao abrir os dados; reload offline mostra uma tela segura sem conteúdo familiar. Ícones podem ser regenerados com `node scripts/gerar-icones.mjs` (Chrome instalado).

A suíte real ampliada deve rodar em lotes com reset restrito entre eles para não consumir a quota de cinco entradas por usuário em 15 minutos. Não enfraquecer o limite de produção para acomodar testes. Os testes PWA alteram temporariamente apenas dist/sw.js e restauram no finally; executar com um worker, sem build concorrente.

Resultados por micro-etapa em docs/verificacoes/. Antes de repetir a suíte E2E, aplicar supabase/tests/reiniciar-compartilhamento-qa.sql e supabase/tests/reiniciar-onboarding-qa.sql somente no projeto dedicado. Confirmação/recuperação por e-mail, SMTP, HTTPS, informações legais e backup bloqueiam piloto externo. [QA interrompido](docs/verificacoes/qa-interrompido.md): não há liberação de CAOS.
