# Pendências para finalizar — 09/12/2026

Base implementada e enviada: `6cc30b0`. Compras, agenda/.ics, finanças, PWA, exportação JSON e exclusão reautenticada estão conectados ao Supabase dedicado. Última regressão: typecheck/lint/build, 115 unitários e seis E2E passaram. Evidências em T21A/B/C; isso não equivale à aprovação independente.

## Ordem de retomada

1. **CI concluída em 11/12/2026:** workflow criado e execução remota aprovada no commit ffe85c2; evidência em docs/verificacoes/T22-ci.md.
2. **Hospedagem e Auth (T06E/T22):** definir provedor/domínio HTTPS, publicar ambiente de validação, configurar redirects e SMTP, testar cadastro/confirmar e-mail/recuperar senha de ponta a ponta. Pergunta enviada ao usuário sobre Vercel/Resend ou serviços existentes; sem resposta até este registro. Proteção contra senhas vazadas segue desativada no Supabase, conforme advisor.
3. **Operação e privacidade (T22):** obter responsável legal e contato, finalizar aviso/base legal/retenção, confirmar política real de backups e ensaiar restauração isolada. Monitorar execução e atraso da purga horária. Cron configurado, função testada e três execuções agendadas observadas com sucesso em 11/12; ver docs/verificacoes/purga-agendada.md.
4. **Compatibilidade (T16/T23):** importar .ics em calendário externo real; validar instalação/navegação/offline em HTTPS e Safari/iOS físico. Emulação Chrome não substitui dispositivo real.
5. **QA independente (T23):** retomar com URL e hash atuais, concluir cobertura funcional, acessibilidade, desempenho, segurança e regressão; QA mantém sua própria fila. Rodada local e reteste concluídos em 11/12: QA-01/QA-02 corrigidos e aprovados no commit 277180f; ver docs/qa/rodada-local-2026-12-11.md. Cobertura global ainda parcial, sem liberação CAOS.
6. **CAOS e fechamento (T24/T25):** rodada dirigida antecipada por solicitação explícita do usuário executada em 11/12 sobre d243601, seguida de triagem QA sem novo defeito confirmado. Evidências em [CAOS](qa/caos-2026-12-11.md) e [triagem QA](qa/triagem-caos-2026-12-11.md). Cobriu rajadas, concorrência em Compras, offline, navegação e dimensões. Faltam CAOS dos demais módulos, dispositivos físicos e cobertura global; MCP estava bloqueado e foi usado Chrome isolado. Completar T23 antes da aprovação global, então regressão final e entrega da URL validada.

## Ambiente preservado

- Workspace: `C:\Users\rafae\Documents\App Gestão Doméstica`; branch main, origin GitHub.
- Supabase dedicado: `nfytqeddgkiwzkuhtnjw`; dez migrations alinhadas; Edge `excluir-dados` v1 ativa. Segredos administrativos somente no servidor.
- Preview: `http://127.0.0.1:4173`. Credenciais sintéticas em `.qa/credentials.json`, ignoradas; nunca imprimir nem excluir essas contas estáveis.
- Exclusão usa fixtures descartáveis novas via `scripts/preparar-exclusao-qa.mjs` e SQL gerado em `.qa/`; as usadas pelo desenvolvimento foram limpas. Reprovisionar antes de repetir specs destrutivas.
- MCP Chrome funciona. QA pode ter deixado suas páginas de teste abertas; conferir inventário antes de operar.
- Não alterar `docs/qa/tasks.md` pelo principal nem converter bloqueios em aprovação. A fila ainda contém o parecer pré-código e deverá ser atualizada pelo QA quando disponível.
