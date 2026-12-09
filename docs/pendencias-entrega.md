# Pendências para finalizar — 09/12/2026

Base implementada e enviada: `6cc30b0`. Compras, agenda/.ics, finanças, PWA, exportação JSON e exclusão reautenticada estão conectados ao Supabase dedicado. Última regressão: typecheck/lint/build, 115 unitários e seis E2E passaram. Evidências em T21A/B/C; isso não equivale à aprovação independente.

## Ordem de retomada

1. **CI no GitHub (T22):** criar workflow para instalação pelo lockfile, typecheck, lint, unitários, build e Deno check/lint da Edge; verificar execução remota. Pesquisa feita, nenhum workflow criado. Actions verificadas: checkout v7.0.1 SHA `3d3c42e5aac5ba805825da76410c181273ba90b1`; setup-node v7.0.0 SHA `820762786026740c76f36085b0efc47a31fe5020`. Reconfirmar versões ao retomar.
2. **Hospedagem e Auth (T06E/T22):** definir provedor/domínio HTTPS, publicar ambiente de validação, configurar redirects e SMTP, testar cadastro/confirmar e-mail/recuperar senha de ponta a ponta. Pergunta enviada ao usuário sobre Vercel/Resend ou serviços existentes; sem resposta até este registro. Proteção contra senhas vazadas segue desativada no Supabase, conforme advisor.
3. **Operação e privacidade (T22):** obter responsável legal e contato, finalizar aviso/base legal/retenção, confirmar política real de backups e ensaiar restauração isolada. Monitorar execução e atraso da purga horária. Cron configurado e função testada; execução agendada ainda não observada.
4. **Compatibilidade (T16/T23):** importar .ics em calendário externo real; validar instalação/navegação/offline em HTTPS e Safari/iOS físico. Emulação Chrome não substitui dispositivo real.
5. **QA independente (T23):** retomar com URL e hash atuais, concluir cobertura funcional, acessibilidade, desempenho, segurança e regressão; QA mantém sua própria fila. Nova tentativa em 09/12 confirmou ferramentas e começou inspeção, mas terminou novamente por limite da plataforma antes de relatório/alterações. Não há aprovação funcional global.
6. **CAOS e fechamento (T24/T25):** somente após todos os achados QA resolvidos e retestados; executar esforço, triagem QA, correções atômicas, regressão final e entrega da URL validada.

## Ambiente preservado

- Workspace: `C:\Users\rafae\Documents\App Gestão Doméstica`; branch main, origin GitHub.
- Supabase dedicado: `nfytqeddgkiwzkuhtnjw`; dez migrations alinhadas; Edge `excluir-dados` v1 ativa. Segredos administrativos somente no servidor.
- Preview: `http://127.0.0.1:4173`. Credenciais sintéticas em `.qa/credentials.json`, ignoradas; nunca imprimir nem excluir essas contas estáveis.
- Exclusão usa fixtures descartáveis novas via `scripts/preparar-exclusao-qa.mjs` e SQL gerado em `.qa/`; as usadas pelo desenvolvimento foram limpas. Reprovisionar antes de repetir specs destrutivas.
- MCP Chrome funciona. QA pode ter deixado suas páginas de teste abertas; conferir inventário antes de operar.
- Não alterar `docs/qa/tasks.md` pelo principal nem converter bloqueios em aprovação. A fila ainda contém o parecer pré-código e deverá ser atualizada pelo QA quando disponível.
