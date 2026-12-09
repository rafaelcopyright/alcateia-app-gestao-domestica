# Alcateia — contrato de engenharia

Leia `produto.md`, `FEATURE-PREPARATION.md`, `TASK-PLAN.md` e `docs/arquitetura.md` antes de implementar.

- Stack obrigatória: React 19, TypeScript strict, Vite, Tailwind, vite-plugin-pwa/Workbox, TanStack Query, Supabase Auth/PostgreSQL/Realtime.
- Não codificar com requisito crítico indefinido. Apresentar o plano e concluir revisão pré-código primeiro.
- Uma micro-etapa por vez: declarar arquivos e critério de pronto; implementar; validar; commit atômico antes de avançar.
- Primeiro commit excepcional: `Hello World`. Demais: Conventional Commits em pt-BR, verbo no imperativo.
- Separar apresentação, hooks, serviços/regras e repositórios. Componentes não fazem queries diretas.
- Nomes semânticos, funções curtas, guard clauses, constantes nomeadas, sem `any`, catch vazio ou console de depuração.
- Não versionar segredos, sessões, dados reais ou resultados de teste inventados.
- RLS e políticas explícitas de SELECT/INSERT/UPDATE/DELETE em toda tabela criada. Negar explicitamente operações reservadas a RPCs; não abrir escrita para satisfazer a matriz.
- Um cliente Supabase; assinaturas filtradas por alcateia_id; cleanup removeChannel; revalidação no retorno à aba e reconexão.
- Não usar DELETE físico como evento de negócio em tempo real. Ver decisão de publicação em `docs/arquitetura.md`.
- Não substituir Supabase por backend falso nem apresentar dados simulados como persistidos. Fixtures são apenas dados sintéticos de teste.
- Validar typecheck, lint, build e testes pertinentes a cada etapa. Sem avançar com falha obrigatória.
- QA é responsável por `docs/qa/tasks.md`, ordenado por severidade, com reprodução, esperado/obtido, ambiente e evidência.
- CAOS só inicia com todas as tasks QA resolvidas, retestadas e aprovadas. Seus achados voltam ao QA antes da correção/regressão.
- Subagentes recebem URL real e usam MCP chrome-devtools. Ausência de ferramenta, URL ou dispositivo deve ser registrada, nunca convertida em aprovação.
- Multiagente sequencial: planejamento → desenvolvimento/revisão → QA → correção/regressão → CAOS → QA final.
- Atualizar os documentos canônicos ao mudar escopo/arquitetura. `docs/` é a wiki local sanitizada.
