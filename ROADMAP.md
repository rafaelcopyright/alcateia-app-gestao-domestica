# Alcateia — roteiro de evolução

O [MVP](PRODUCT.md) está publicado. A ordem abaixo organiza as pendências conhecidas, sem datas de entrega definidas. A [fila de QA](docs/qa/tasks.md) registra quais cenários já foram verificados.

## Próximas validações

| Prioridade | Entrega | Critério de conclusão |
| --- | --- | --- |
| 1 | Recuperação de acesso | Receber a mensagem real, redefinir a senha e entrar novamente. Registrar a configuração de envio e a revisão da proteção contra senhas vazadas. |
| 2 | Instalação e acessibilidade | Validar instalação, abertura, atualização e retomada em Android e iOS físicos. Registrar resultados com Safari, VoiceOver, teclado, gestos e zoom de 200%. |
| 3 | Calendário externo | Importar um arquivo `.ics` no calendário do celular e conferir data, hora, fuso e recorrência. |

## Antes de ampliar o uso

- **Privacidade** — Identificar o responsável e o canal de atendimento. Revisar aviso, bases legais e prazos de retenção.
- **Continuidade** — Confirmar a política de backups, ensaiar uma restauração isolada e acompanhar atrasos da purga agendada.
- **Domínio** — Enquanto a ideia estiver em teste, manter os endereços do Netlify. Se o domínio próprio for registrado, configurar a página pública, o subdomínio do app e os retornos de autenticação. Repetir os testes de convite e recuperação.

## Funcionalidades para avaliar após o MVP

- Notificações push de lembretes com o aplicativo fechado.
- Sincronização bidirecional com o calendário do celular, incluindo tratamento de alterações e cancelamentos.

Essas duas funcionalidades aguardam priorização. Hoje o app oferece avisos visuais e exportação para calendário.

## Entregas concluídas

- [x] Cadastro, administração familiar, convites, compras, agenda e finanças compartilhadas.
- [x] PWA instalável, página de apresentação independente e integração contínua.
- [x] Confirmação por e-mail com convite preservado e validação de código no campo de nome.
- [x] Recuperação de casa individual criada por engano, com confirmação e cancelamento.
- [x] QA e CAOS da versão publicada no [escopo testado](docs/qa/tasks.md).

Consulte também o [plano técnico](TASK-PLAN.md), as [pendências operacionais](docs/pendencias-entrega.md) e o [histórico de decisões](DECISIONS.md).
