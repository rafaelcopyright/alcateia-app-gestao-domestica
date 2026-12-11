# QA local — rodada curta de 11/12/2026

owner_role: qa
resultado: parcial_achados_corrigidos_retestados
gate_G2: nao_aprovado
gate_CAOS: nao_liberado
frontend: ffe85c247dc88b0a02d0404b18e4d57e660aee19
url: http://127.0.0.1:4173
backend: projeto Supabase dedicado, dados sintéticos
ambiente: Chrome 158.0.0.0 / Windows 10 x64; desktop 1446×665, mobile emulado 320×740 e comparação 375×812; DPR 1

O principal informou o commit posterior a738005 de documentação, sem alteração de frontend/build durante a rodada. Não houve rebuild pelo QA. Credenciais foram lidas do arquivo ignorado sem imprimir senhas nem incluí-las em artefatos. Contextos de navegador separados foram usados para admin e membro; uma segunda aba do admin validou propagação de logout.

## Execução efetiva

Ran: MCP chrome-devtools para navegação, preenchimento, clique, inspeção acessível, JavaScript de leitura, emulação, screenshot e inspeção de cache/rede. Em tentativas anteriores de retomada houve trava de perfil do MCP; nesta rodada de 11/12 ele respondeu. Não foram executadas specs destrutivas nem exclusão das contas estáveis.

| Caso | Ação executada | Resultado observado |
| --- | --- | --- |
| Rota protegida | Abrir /alcateia em contexto sem sessão | Redirecionou a /entrar. |
| Login real | Entrar com admin e membro sintéticos em contextos isolados | Admin chegou a Compras; membro sem família chegou ao onboarding. |
| Último admin | Admin sozinho tentou Sair da Alcateia e confirmou | Operação recusada; mensagem pede promover outra pessoa. Dialog abriu com foco em Cancelar, cancelamento devolveu foco à origem. |
| Convite inválido | Conta sem família enviou ALC-INVALIDO | Mensagem genérica orientou pedir novo código; não revelou nome da família. |
| Convite válido | Admin gerou convite, membro entrou pelo código | Membro entrou na Casa do Ipê; ambos exibiram dois membros. Código não foi incluído no relatório. |
| Permissões visuais | Membro abriu Alcateia e Finanças | Sem controles de convite/admin/configuração ou orçamento admin; podia sair da família e editar dados domésticos. Não substitui teste de RPC hostil. |
| Compras | Admin adicionou QA 1112 Arroz por Enter | Um item criado; campo limpo e foco mantido. |
| Compras entre sessões | Membro iniciou Modo Compras e marcou item | Admin exibiu item em No carrinho, progresso 1/1 e autor Lia QA sem reload. Não foi medida latência p95. |
| Agenda | Admin criou lembrete único de hoje/dia inteiro, responsável Todos | Segunda sessão recebeu o lembrete e aviso de hoje sem reload. |
| Conclusão de agenda | Membro concluiu QA 1112 Revisar filtro | Pendência desapareceu e aviso de hoje foi retirado. Recorrência complexa não foi reexecutada nesta rodada curta. |
| Financeiro inválido | Enviar despesa de 0,001 | Rejeição clara de precisão; formulário permaneceu editável. |
| Financeiro válido | Corrigir valor para 0,10 e salvar | Despesa 0,10 e saldo -0,10; segunda sessão refletiu o lançamento. |
| Filtro financeiro | Ativar Pagos com único lançamento pendente | Lista ficou vazia; cards permaneceram com despesa 0,10 e saldo -0,10, como contrato. |
| Offline na sessão | Emular Offline e tentar marcar lançamento pago | Mensagem Sem conexão; mutação recusada com aviso e status continuou Pendente. |
| Cache | Inspecionar CacheStorage no admin | Um cache alcateia-precache-v2-v1, 28 URLs; nenhuma URL /rest/, /auth/ ou supabase.co. Não houve leitura/impressão de tokens. |
| Sessão em nova aba | Abrir Finanças em segunda aba do mesmo contexto admin | Sessão restaurada e família correta exibida. |
| Logout multia aba | Sair da conta na primeira aba | Segunda aba foi a /entrar, alcateia-auth ausente e nome familiar ausente do DOM. |
| Saída de membro | Membro saiu da família e confirmou | Voltou ao onboarding sem apagar a conta; posteriormente saiu da sessão. |

## Achados

- QA-01, P2: ano financeiro truncado a 320px. [Evidência visual](financas-320-1112.png). Em 375px o ano completo ficou legível. A largura do campo foi 176px e 231px, respectivamente.
- QA-02, P3: limpar um comprado usa “1 itens” na confirmação e no sucesso.

Os detalhes, esperado/obtido, ambiente e critérios de reteste estão em [tasks.md](tasks.md). Nenhum outro defeito foi demonstrado nesta amostra; isso não significa cobertura completa.

## Cobertura visual e limitações da ferramenta

Compras, Agenda, Alcateia e Finanças foram inspecionadas via árvore acessível em 320px; medições nas telas de Compras, Agenda e Finanças não encontraram overflow horizontal. Finanças teve screenshot inline inspecionado em 320 e 375px. A gravação direta do screenshot pelo MCP foi recusada pelas raízes configuradas; o mesmo PNG retornado inline foi salvo sem transformação via Node em docs/qa/financas-320-1112.png.

O teste de reload offline ficou inconclusivo. A ferramenta continuava indicando Offline e um fetch de prova retornou ERR_INTERNET_DISCONNECTED, porém navigator.onLine voltou true depois da navegação e chamadas API atendidas sob service worker retornaram 200. Portanto não se pode concluir que o aplicativo vazou cache persistente nem afirmar que o fallback foi validado nesta condição. Repetir com offline aplicado ao contexto completo/service worker ou desconexão real antes de fechar AC-19.

Não foram medidos p95 de sincronização, LCP/CLS/INP, contraste completo, axe, zoom 200%, Safari real, multitoque físico, instalação nativa, atualização real em produção ou importação ICS em calendário externo. O teste de login inválido havia sido observado na retomada anterior, mas não foi reexecutado no commit desta rodada e não entra como gate concluído aqui.

## Dados de teste após a rodada

- Lia QA voltou a não pertencer a família, como no início; contas estáveis intactas e sessões de teste encerradas.
- Item QA 1112 Arroz foi limpo pela UI (exclusão lógica).
- Lançamento QA 1112 Centavos de R$ 0,10 foi excluído pela UI; segunda aba confirmou cards zerados.
- Lembrete QA 1112 Revisar filtro permanece concluído no histórico sintético da Casa do Ipê.
- Nenhuma limpeza global, reset de família, SQL destrutivo ou exclusão Auth foi executada.

## Gate e próximos testes

QA-01/QA-02 foram corrigidos e aprovados no reteste limitado abaixo. A revisão completa do MVP continua pendente: cenários adversos de RLS/REST e concorrência, cinco usuários, fluxo completo de privacidade com descartáveis novos e os itens não cobertos acima. Evidências do desenvolvimento não foram convertidas em aprovação QA independente.

Também permanecem bloqueios externos já registrados pelo principal: SMTP/HTTPS, aviso jurídico final/controlador/contato, backup/restauração, importação manual ICS e Safari físico. Nenhuma aprovação global ou liberação de CAOS foi emitida.

## Reteste dirigido — build 277180f

Executado em 11/12/2026, mesmo Chrome/MCP/backend, contexto isolado novo `qa-reteste-277180f`. O commit local foi confirmado como 277180f98bfb2b0b0d1b6dc5a00254ed7faba252. Os recursos carregados no navegador coincidiram com dist/index.html: `/assets/index-DNArVLKa.js` e `/assets/index-BpbggaLM.css`. Assim, o reteste não reutilizou o build anterior.

QA-01 aprovado: mês/ano completos em 320×740 e 375×812; largura do campo 280 e 335px, respectivamente; nenhuma rolagem horizontal. Botão anterior mudou 2026-12 para 2026-11; próximo voltou a 2026-12. Foco permaneceu no botão acionado. Evidências: [320px](financas-320-reteste-277180f.png) e [375px](financas-375-reteste-277180f.png), screenshots MCP sem transformação salvos via Node. Correção CSS aad1e0e incluída nesse build.

QA-02 aprovado: um item comprado exibiu “1 item sairá da lista”, “1 item removido.” e “1 item restaurado.”. Com dois itens, exibiu “2 itens sairão da lista”, “2 itens removidos.” e “2 itens restaurados.”. Além das mensagens, os registros efetivamente saíram/reapareceram e o progresso voltou a 1/1 e 2/2. Correção 277180f.

A regressão ficou restrita a navegação de mês, criação/marcação de itens e limpeza/desfazer. Itens sintéticos QA Reteste Um/Dois foram limpos novamente ao final e sessão encerrada. Nenhuma conta/família foi excluída. Não foram reexecutadas as demais coberturas da rodada, nem testes de CAOS.

Resultado: zero defeitos abertos nesta amostra; QA global permanece parcial e CAOS não liberado.
