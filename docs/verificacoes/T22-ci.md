# T22 — CI verificada em 11/12/2026

Commit `ffe85c247dc88b0a02d0404b18e4d57e660aee19`, workflow Qualidade ativo. [Execução 48817581606](https://github.com/rafaelcopyright/alcateia-app-gestao-domestica/actions/runs/48817581606): job Frontend e Edge concluído com sucesso, incluindo npm ci, typecheck, lint, unitários, build e Deno check/lint. Cada passo remoto foi consultado pelo conector GitHub.

Verificação local também passou: 115 testes unitários, tipagem, lint, build/PWA e Deno com lock congelado. Permanece o aviso de depreciação inlineDynamicImports interno ao plugin PWA, sem falha de build.

CI não executa SQL/E2E com credenciais, não publica nem substitui QA. A subetapa de CI está concluída; T22 continua aberta por hospedagem/SMTP, dados legais, backup/restauração e validação operacional.

CI das correções QA também aprovada: commit 277180f98bfb2b0b0d1b6dc5a00254ed7faba252, execução 48818815056 concluída com sucesso.
