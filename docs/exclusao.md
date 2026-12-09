# Exclusão — revisão pré-código T21B

## Contrato e limites

Edge Function `excluir-dados`: valida assinatura/expiração do JWT, usuário Auth corrente e sessão original no banco; exige senha novamente pelo Auth. Não aceita identidade informada pelo cliente. Chaves administrativas ficam apenas no ambiente servidor. Limite adicional de cinco tentativas por usuário em quinze minutos, antes de verificar senha. Respostas não incluem erros SQL ou credenciais.

Conta: registrar pedido idempotente após reautenticação e chamar Auth Admin hard delete. Trigger BEFORE DELETE em auth.users executa limpeza na mesma transação da remoção Auth: bloqueia famílias, impede último admin, remove perfil/vínculos/autoria estruturada, transfere responsáveis para Todos e preserva conteúdo doméstico compartilhado. Excluir conta não remove texto pessoal que alguém escreveu dentro de títulos/descrições; avisar o usuário para revisar esse conteúdo antes. Falha na limpeza reverte a exclusão Auth. Falha antes da chamada deixa pedido retomável; não existe usuário parcialmente excluído por duas transações de limpeza.

Família: transação verifica sessão, admin e confirmação textual do nome corrente, bloqueia a família, remove domínio/convites/vínculos em cascata e conclui pedido. Contas individuais permanecem. Remoção física não é publicada: outros clientes perdem autorização imediatamente no servidor e revalidam vínculo ao retomar aba ou em até 30s enquanto online; telas offline já carregadas não podem ser apagadas remotamente.

Retries usam UUID estável, tipo e família. Consulta de conclusão permite responder a um JWT ainda assinado/válido após a conta ser apagada; não concede dados nem novas operações. JWT vencido não permite essa consulta. Reuso da chave para outro alvo é rejeitado. Diário guarda somente IDs/status/horário por até 30 dias. Deadlocks entre remoção Auth, FKs e onboarding são abortados pelo PostgreSQL e podem ser repetidos sem efeito parcial; não há promessa de êxito de toda disputa.

## Purga

Job horário remove tombstones com mais de 29 dias (margem para prazo operacional de 30 dias), tentativas antigas, convites vencidos/revogados e pedidos antigos. Conclusões ativas da agenda são histórico compartilhado: permanecem até excluir família; versões de planejamento de séries excluídas são purgadas, mantendo somente identidade mínima necessária ao histórico. Queda/pausa do banco suspende cron: operação deve monitorar execução e atraso. Backups seguem política do provedor ainda pendente de confirmação; não prometer apagar backups imediatamente.

## Revisão e verificação

Revisão do desenvolvimento: FKs compostas preservam isolamento; todas as novas tabelas privadas terão quatro policies de negação e grants restritos. Rotinas administrativas não serão executáveis por anon/authenticated. Autoria e responsáveis serão alterados com incremento de versão para evitar edição antiga restaurar vínculo; snapshots de conclusão também perdem responsável excluído. Locks por família preservam limite/último admin nas disputas.

Pronto após: SQL rollback com último admin, limpeza integral/rollback forçado, família A/B, sessão revogada, grants e purga; Edge real com senha incorreta/correta, não admin, idempotência, conta removida e resposta perdida; Deno check/lint, frontend typecheck/lint/build/regressão. Interface e aviso são T21C; QA independente continua separado.

Fontes consultadas em 09/12/2026: [Auth e exclusão](https://supabase.com/docs/guides/auth/managing-user-data), [validação de JWT](https://supabase.com/docs/reference/javascript/auth-getclaims), [headers Edge](https://supabase.com/docs/guides/functions/auth-headers), [segredos no servidor](https://supabase.com/docs/guides/functions/secrets), [Cron](https://supabase.com/docs/guides/cron/quickstart).
