# Pendências para finalizar — 15/12/2026

O [PWA](https://nossaalcateia-app.netlify.app) e a [página de apresentação](https://nossaalcateia.netlify.app) estão publicados separadamente. A versão 2b624c2 do PWA passou por tipagem, lint, build, 117 testes unitários e [QA de produção](qa/producao-2026-12-14.md).

## Ordem de retomada

1. **CI concluída em 11/12/2026:** workflow criado e execução remota aprovada no commit ffe85c2; evidência em docs/verificacoes/T22-ci.md.
2. **Autenticação** — HTTPS e retornos configurados no Supabase. Validar entrega, confirmação e recuperação de senha com uma caixa de teste real. Definir SMTP e revisar a proteção contra senhas vazadas.
3. **Operação e privacidade (T22):** obter responsável legal e contato, finalizar aviso/base legal/retenção, confirmar política real de backups e ensaiar restauração isolada. Monitorar execução e atraso da purga horária. Cron configurado, função testada e três execuções agendadas observadas com sucesso em 11/12; ver docs/verificacoes/purga-agendada.md.
4. **Compatibilidade** — Restam importação de .ics em calendário externo, uso instalado em aparelhos físicos, Safari/iOS, VoiceOver, teclado móvel, gestos físicos e zoom nativo de 200%. No WebKit 27.2 em Windows, login, layout de 320 a 1440 px, [navegação por toque emulado em 390 px](qa/webkit-2026-12-15.json) e logout passaram.
5. **QA independente** — QA-04 a QA-07 corrigidos e aprovados. O [parecer](qa/tasks.md) liberou CAOS no escopo executável em 14/12. A [integração](qa/integracao-producao-2026-12-14.md) inclui testes com cinco usuários, alterações simultâneas e exclusão com contas descartáveis.
6. **CAOS e fechamento** — A rodada local de 11/12 foi seguida pela rodada em produção iniciada em 15/12. Acompanhar a triagem na [fila do QA](qa/tasks.md).

## Ambiente preservado

- Workspace: `C:\Users\rafae\Documents\App Gestão Doméstica`; branch main, origin GitHub.
- Supabase dedicado: `nfytqeddgkiwzkuhtnjw`; dez migrations alinhadas; Edge `excluir-dados` v1 ativa. Segredos administrativos somente no servidor.
- Preview: `http://127.0.0.1:4173`. Credenciais sintéticas em `.qa/credentials.json`, ignoradas; nunca imprimir nem excluir essas contas estáveis.
- Exclusão usa fixtures descartáveis novas via `scripts/preparar-exclusao-qa.mjs` e SQL gerado em `.qa/`; as usadas pelo desenvolvimento foram limpas. Reprovisionar antes de repetir specs destrutivas.
- MCP Chrome funciona. QA pode ter deixado suas páginas de teste abertas; conferir inventário antes de operar.
- O QA mantém a fila em docs/qa/tasks.md e registra limitações de ambiente separadamente dos defeitos.
