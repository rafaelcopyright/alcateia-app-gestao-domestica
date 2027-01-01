# Alcateia — histórico de decisões

O histórico registra escolhas que afetam o produto, a segurança ou a operação. Ao rever uma escolha, acrescente uma entrada com a mudança, o motivo e a referência à decisão anterior.

## 08/12/2026 — Escopo do MVP

| Decisão | Motivo e consequência |
| --- | --- |
| Uma casa ativa por conta, com até cinco pessoas | Simplifica a navegação e define quais registros cada pessoa pode acessar. A casa pode começar com uma pessoa. |
| Administração delegável e convites restritos a administradores | A família controla quem entra. O sistema protege o último administrador e exige uma conta própria para cada pessoa. |
| Todos os membros podem editar os dados domésticos | Compras, agenda e planejamento financeiro são responsabilidades compartilhadas. |
| Avisos visuais e exportação de calendário | Permitem usar a agenda sem exigir permissões de push nem resolver conflitos de sincronização bidirecional no MVP. |

Fonte — [Preparação e escopo aprovado](FEATURE-PREPARATION.md).

## Implementação do MVP — Arquitetura e operação

- **PWA mobile-first.** React 19, TypeScript estrito, Vite e Tailwind compõem a interface. Workbox mantém recursos estáticos em cache e oferece uma tela offline. Respostas privadas ficam fora do cache persistente do PWA para reduzir exposição em aparelhos compartilhados.
- **Isolamento das famílias.** Supabase Auth identifica a pessoa. O PostgreSQL aplica políticas RLS e restrições de integridade. Operações que precisam ocorrer juntas usam transações.
- **Colaboração em tempo real.** Um cliente Supabase compartilha a conexão. Assinaturas filtradas por família atualizam consultas do TanStack Query. A retomada da aba revalida dados. Alterações versionadas evitam sobrescrever silenciosamente outra edição.
- **Publicação separada.** A [página de apresentação](https://nossaalcateia.netlify.app) e o [PWA](https://nossaalcateia-app.netlify.app) usam projetos distintos. O domínio próprio permanece em avaliação.

Fontes — [Arquitetura e contratos](docs/arquitetura.md), [diagramas](docs/diagramas.md) e [operação](docs/operacao.md).

## 15/12/2026 — Confirmação e recuperação por convite

- **Preservar o convite.** O código viaja no fragmento do link e é retirado da barra de endereço. No cadastro, a cópia local fica vinculada à conta por até 24 horas para permitir o retorno em outra aba. Em outro navegador, a pessoa reabre o link original. Esse prazo local é independente da validade do convite no servidor.
- **Validar antes de criar.** O formato do texto apenas indica quando consultar o servidor. A consulta informa disponibilidade sem consumir o convite nem revelar a família. A entrada verifica novamente as condições.
- **Proteger a casa original.** A troca de uma casa individual vazia exige reautenticação e confirmação do nome. A exclusão da casa e a entrada no destino ocorrem em uma transação. Uma falha desfaz ambas. Casas com registros domésticos ou histórico de outros membros ficam fora desse fluxo.

Evidências — [Registro de QA e CAOS](docs/qa/tasks.md) e [contratos de recuperação](docs/arquitetura.md).

Veja as [regras vigentes](PRODUCT.md) e o [roteiro de evolução](ROADMAP.md).
