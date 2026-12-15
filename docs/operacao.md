# Operação e validação

## CI

Workflow `.github/workflows/qualidade.yml`: push em main, pull requests e execução manual. Node 24, npm ci, tipagem, lint, unitários, build do PWA e Deno 2.9.6 check/lint com lock congelado para a função de exclusão. Actions fixadas por SHA, permissão somente de leitura e credenciais Git não persistidas.

CI não recebe credenciais Supabase, não publica site nem aplica migrations. Build sem variáveis valida compilação, não conexão ao backend. Testes SQL e E2E reais continuam separados, no projeto dedicado com fixtures; CI verde não implica aprovação deles nem do QA/CAOS.

## Antes do piloto

O Netlify hospeda a [apresentação](https://nossaalcateia.netlify.app) a partir de landing e o [PWA](https://nossaalcateia-app.netlify.app) a partir de dist, com public/_redirects para as rotas diretas. A publicação é manual e separada por projeto. O Supabase usa a origem HTTPS do PWA como Site URL e permite /entrar, /convite e /redefinir-senha nessa origem. Ainda falta validar a entrega de confirmação e recuperação em uma caixa real e definir SMTP. Segredos administrativos nunca entram no frontend ou em PRs.

Confirmar responsável legal/contato e política de retenção/backup; ensaiar restauração em ambiente isolado. Verificar execução e atraso do job `alcateia-purga-privacidade` e revisar os alertas Supabase. Ainda não há evidência de restauração nem liberação de piloto.

## Retomada e reversão

Usar commits atômicos e rollback por revert no frontend. Banco exige migration corretiva e plano de restauração; não apagar histórico para ocultar falhas. Conferir timestamps locais com o ledger remoto antes de aplicar migrations. Após qualquer correção, executar regressão pertinente e devolver achados ao QA.
