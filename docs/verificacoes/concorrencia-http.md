# Concorrência HTTP — complemento T05, T09 e T14

Em 09/12/2026, `npx playwright test tests/e2e/concorrencia-http.spec.ts`: 2 testes aprovados (7,1 s), clientes Supabase reais e contas sintéticas, requisições disparadas por Promise.all no processo Node. Sem serialização pelo conector MCP SQL. Não há instrumentação de locks internos do servidor; a evidência é concorrência das requisições clientes e os resultados persistidos.

- Mesmo convite disputado por dois usuários: um entra, o outro recebe convite_indisponivel.
- Dois convites válidos, emitidos por administradores diferentes, disputam a quinta vaga: uma entrada e uma rejeição, total cinco membros ativos.
- Dois admins rebaixam a si próprios: um sucesso, um ultimo_admin, exatamente um admin preservado. Administração inicial restaurada no finally.
- Dois usuários marcam um item com a mesma versão: um sucesso e um conflito 40001.
- Dois usuários concluem a mesma ocorrência: mesmo ID de conclusão, versão 1 em ambas as respostas.
- Seis chamadas de entrada de usuário já vinculado: cinco rejeições ja_possui_alcateia e uma limite_de_tentativas. O limite é aplicado antes da verificação de vínculo; este caso testa a quota concorrente, sem alegar seis códigos inválidos de usuário livre.

Reprodução: executar os resets de compartilhamento e onboarding exclusivamente no projeto dedicado, depois o comando acima. A conta QA4 é reutilizada após remover sua família sintética de onboarding pelo reset existente. Cleanup remove vínculos temporários, lista e lembrete de teste e restaura o admin inicial. Registros excluídos logicamente permanecem como histórico sintético.

Tipagem e lint aprovados. Este teste complementa a evidência SQL anterior; não equivale a aprovação independente de QA/CAOS.
Build e 108 testes unitários aprovados; aviso de chunk inicial acima de 500 kB permanece para T20.
