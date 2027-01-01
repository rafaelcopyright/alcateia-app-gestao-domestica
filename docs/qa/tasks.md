# Fila QA — Alcateia

owner_role: qa
status: qa_caos_convites_producao_aprovados_escopo_executado

## Convites em produção — QA da interface em 15/12/2026

**QA final e CAOS aprovados no escopo executado.** Zero defeitos abertos nesta rodada no [PWA publicado](https://nossaalcateia-app.netlify.app), versão `index-BLCDHZLx.js`.

- MCP Chrome DevTools em 320 × 640 com toque emulado. A URL deixou de exibir o código e a navegação entre entrada e cadastro preservou o convite. Formulários vazios sinalizaram invalidez e a largura permaneceu em 320 px.
- Chrome via Playwright em 360 e 390 px, dois logins reais de contas sintéticas, com escrita de dados domésticos bloqueada. A entrada normal abriu Compras. A entrada por convite com casa individual abriu a troca com o código preenchido. Na casa compartilhada houve orientação sem formulário de exclusão. Foi possível cancelar ambos os fluxos sem alteração de dados ou rolagem horizontal.
- Cinco cenários dos arquivos `confirmacao.spec.ts` e `convite-validacao.spec.ts` executados contra a interface publicada com respostas interceptadas. Cinco aprovados. Cobertura de cadastro e reenvio com e sem convite, retorno em outra aba, código disponível e indisponível como nome, cancelamento e confirmação de troca.
- Erros simulados em 320 px. Após interrupção de rede no cadastro, foi possível tentar novamente. O limite de reenvio e o código de e-mail vencido exibiram orientações e preservaram o convite.
- Integração real com contas sintéticas, conforme evidência do desenvolvimento. Cadastro por convite retornou HTTP 200. O e-mail chegou ao Gmail e foi aberto em nova página do mesmo navegador. Verificação HTTP 303 e token HTTP 200 retornaram ao formulário com o código preenchido. Código indisponível no campo de nome ofereceu uso como nome e código válido ofereceu entrada.
- Na mesma integração, o desenvolvimento criou uma casa individual vazia. Cancelar não gerou pedido. Confirmar com nome e senha enviou um único POST HTTP 200 concluído e abriu Compras no destino correto. A consulta SQL confirmou ausência da casa de origem, duas contas confirmadas no destino e um convite consumido.
- O desenvolvimento confirmou após novo login um único vínculo ativo como membro no destino. Outra conta consultou o convite consumido e recebeu disponibilidade falsa. Manifesto e service worker retornaram HTTP 200.
- Estresse complementar pelo QA no MCP Chrome DevTools. Foram 30 toques sintéticos alternando cadastro e retorno ao convite a intervalos de 75 ms em 300 × 620 com CPU quatro vezes mais lenta. Outros 10 ocorreram em modo paisagem 620 × 300 sem rede, com telas previamente carregadas. A reconexão em 320 × 640 manteve o convite. Nenhum erro de janela, formulário duplicado ou rolagem horizontal.
- CAOS após liberação da interface, com Playwright e CDP em Chrome 360 × 780 e operações externas interceptadas. Seis toques no cadastro e seis no reenvio a 3 px da borda produziram um pedido por ação. Toques duplos a 100 ms em criar com código válido ou indisponível consultaram uma vez sem criar nem ingressar. Cinco toques em conferir geraram uma consulta. Cancelar a 3 px da borda gerou zero exclusões. Após reabrir e preencher, seis toques de confirmação enviaram um único pedido simulado.
- CAOS simulou toques simultâneos em cancelar e excluir com formulário vazio, Escape e rotação para 780 × 360. O diálogo fechou sem exclusão nem rolagem horizontal. O MCP estava ocupado para o CAOS, que usou CDP diretamente. O QA complementou a cobertura pelo MCP, conforme registrado acima.
- Triagem final sem falha reproduzível. O QA repetiu os cinco cenários interceptados contra a interface publicada após CAOS, todos aprovados. A rodada usou emulação móvel, sem aparelho físico.

## Triagem do CAOS e regressão final dos convites — 15/12/2026

**Aprovação local na cobertura executada.** Nenhuma falha reproduzível relatada pelo CAOS, zero tarefas abertas. Mantêm-se os limites de integração da prévia.

- CAOS em Chrome com toque emulado pelo Playwright, 360 × 780. Seis toques no cadastro e seis na borda de reenvio produziram um pedido por ação. Dois toques com intervalo de 100 ms ao validar um código como nome não criaram casa nem efetuaram entrada. Cinco toques para conferir o convite produziram uma consulta. Cancelar a 3 px da borda não enviou exclusão. Após reabrir, seis toques em excluir e entrar produziram um pedido sintético.
- O perfil do MCP estava ocupado para o CAOS. O QA complementou a rodada no MCP Chrome DevTools em 320 × 640 com 20 cliques alternados a intervalos de 70 ms entre cadastro e retorno ao convite. As duas rotas esperadas responderam, com convite preservado, um único formulário e largura de 320 px.
- Regressão com os testes de `15abcbc` no Chrome local. Os cinco testes passaram em 8,3 s. O retorno de e-mail simulado em outra aba abriu a criação de casa no fluxo normal e trouxe o código preenchido no fluxo de convite. Sem aparelho físico ou ações reais no servidor.

## Cadastro, convites e troca de casa — QA local de 15/12/2026

**Aprovado para CAOS local.** Nenhuma falha aberta na cobertura executada da prévia `98d4d42` em `http://127.0.0.1:4173`.

- MCP Chrome DevTools, contexto isolado, toque emulado em 320 × 640. O link de convite removeu o fragmento visível e preservou o código temporário. A navegação para cadastro manteve a intenção de convite e não apresentou rolagem horizontal.
- Chrome com Playwright, `npx playwright test confirmacao.spec.ts convite-validacao.spec.ts --reporter=list`. Cinco testes passaram em 7,5 s. Cadastro e reenvio com e sem convite, disponibilidade do código como nome, confirmação de nome legítimo e troca em 360 × 780. Cancelar não enviou pedido. Confirmar enviou um único pedido de troca.
- Verificação adicional em 320 × 640 com todas as chamadas externas interceptadas. Após cadastro por convite, o código de confirmação de e-mail simulado abriu o formulário com o convite preenchido.
- Limites da evidência. Respostas sintéticas para autenticação e operações de negócio. Sem envio de e-mail, exclusão, validação do servidor publicado ou aparelho físico. O fechamento de produção abaixo refere-se à versão anterior.

## Fechamento após CAOS — 15/12/2026

CAOS em produção executado após liberação de14/12, seguido de triagem/reprodução independente QA. **Nenhuma nova task de defeito; zero tasks abertas. G3 encerrado na cobertura executável registrada, com regressão final aprovada.** Relatórios: [CAOS](caos-producao-2026-12-15.md) e [triagem final QA](triagem-caos-producao-2026-12-15.md). Versão app2b624c2, index-yb-e3we2.js; landing9629c49.

| Investigação | Classificação final | Evidência independente |
| --- | --- | --- |
| CAOS15-I01 casa aparentemente oculta | descartado: seletor da cópia desktop | Em390px STRONG da sidebar oculto; SPAN eyebrow no main visível com CAOS15 Casa. |
| CAOS15-I02 borda após reordenação | descartado: coordenada antiga no roteiro | Checkbox passou de y397,67 para y610,77; duas caixas recalculadas/hit testing corretos alternaram false→true→false. |
| CAOS15-I03 resposta perdida | aprovado: sem defeito | HTTP200 descartado antes do app; segunda sessão confirmou um item antes do retry; duas tentativas com mesma chave; um item após reload nas duas sessões. |

Somente descartáveis0/1 do lote CAOS15; nenhum usuário estável/real. MCP tentou list_pages e ficou bloqueado por perfil em uso; Chrome159 isolado autorizado executou triagem, com limitação explícita. Nenhuma implementação ou commit QA, nenhuma exclusão de conta/família. Lote liberado ao principal para limpeza restrita após encerramento. Limites físicos/externos de G4 permanecem; sem aprovação de piloto público.

## Parecer final em produção — 14/12/2026

**Libero expressamente a rodada CAOS em produção no app 2b624c2, bundle index-yb-e3we2.js, e landing 9629c49.** Zero tasks de defeito abertas: QA-04/05/06/07 corrigidos, retestados e aprovados, com regressão funcional executada. G2 aprovado para a cobertura executável documentada no [relatório](producao-2026-12-14.md), complementada pela [integração do principal](integracao-producao-2026-12-14.md). Usar somente fixtures sintéticas; novos achados CAOS retornam ao QA. Esta liberação não é aprovação de G4/piloto público nem comprovação de dispositivos físicos, e-mail ou operação jurídica/backup.

| Task | Fix | Reteste e regressão em produção |
| --- | --- | --- |
| QA-04 | 7d9ee3d | axe4.11 sem violações em login, compras, agenda, finanças, alcateia, privacidade e landing na versão final; cinco larguras sem overflow. |
| QA-05 | f8ba2d7 | MCP confirmou links livres e navegação Finanças/Alcateia; Chrome isolado final confirmou quatro toques emulados e hit testing em320/375/390/768/1440. Dialog Nova lista e Cancelar acessíveis; foco restaurado. Landing final sem texto interceptado nas cinco larguras. |
| QA-06 | efc7a1a | Atraso controlado de chunk público mostrou main com p[role=status]; falha controlada de Storage mostrou main com p[role=alert] e Tentar novamente. Axe sem aria-allowed-role/landmark/contraste nos dois estados. |
| QA-07 | 2b624c2 | Uma aba real+iframe nested responde atualizando. Meu teste de atualização real protegeu formulário e duas abas e observou navegação; o roteiro perdeu contexto durante o reload. A execução complementar do principal completou a troca BoBdwESs→yb-e3we2, login e ausência do aviso após fechar2ªaba. Sem aprovação fictícia do trecho interrompido do roteiro QA. |

Evidências: producao-reteste-2026-12-14.json; producao-estados-reteste-2026-12-14.json; producao-atualizacao-diagnostico-reteste-2026-12-14.json; producao-atualizacao-reteste-2026-12-14.json; integração complementar. O overlap geométrico de16px na seção da landing não interceptava linhas de texto; a margem extra de9629c49 é melhoria preventiva, sem nova task de defeito.

Revisão pré-código aprovada. Rodada funcional local curta executada em 11/12/2026 com MCP chrome-devtools, Chrome 158/Windows e backend real sintético. Relatório: [rodada local](rodada-local-2026-12-11.md). QA-01/QA-02 corrigidos e retestados no build 277180f. QA-03 retestado no build 32c06cd por Chrome isolado, com fallback autorizado: [reteste HTTP](reteste-http-rede-local-2026-12-11.md). Zero defeitos abertos nestas amostras; requisito MCP não satisfeito na rodada HTTP, cobertura global e dependências externas pendentes. CAOS não liberado.

O QA mantém esta lista por severidade, seguindo [contrato de qualidade](../qualidade.md). Achados da revisão pré-código serão separados de defeitos observados em execução.

## Autorização específica — rodada CAOS antecipada

O usuário pediu explicitamente “Executa o Caos”. Essa instrução autorizou uma rodada dirigida antecipada sobre o HEAD d243601 em http://192.168.1.7:4173, somente com a fixture sintética índice 3 (Casa Onboarding QA). Não significa aprovação global do QA nem conclusão de G2. CAOS encerrou a rodada e só então QA iniciou triagem/reprodução. Duas investigações foram triadas, sem novo defeito confirmado ou correção necessária nesta amostra. [Relatório CAOS](caos-2026-12-11.md) e [triagem QA](triagem-caos-2026-12-11.md). O gate global permanece pendente.

### Investigações recebidas do CAOS

| ID | Severidade proposta se confirmada | Estado da triagem QA | Resultado |
| --- | --- | --- | --- |
| CAOS-I01 | P2 | nao_reproduzido_amostra_encerrada | Quatro repetições com erro de quantidade, limpeza de campos e envio offline por Enter/clique exibiram alerta correto; uma incluiu limpeza/desfazer anteriores. Zero RPC de inclusão, sem item após reconectar. Causa da observação inicial permanece indeterminada; reabrir com estado completo se repetir. |
| CAOS-I02 | P2 | descartado_com_evidencia | Canto x+2/y+2 atinge DIV externa ao botão arredondado; centro e quatro bordas dentro do alvo alternam corretamente. Nenhum defeito de clique confirmado. |

Ambiente comum: Chrome 159.0.8154.58 headless/Windows, Playwright isolado, IP HTTP, HEAD d243601, fixture índice 3; 390×844 para offline e 768×844 para toque. MCP foi novamente tentado e bloqueado por perfil em uso; fallback autorizado, requisito MCP não satisfeito. Passos, esperado/obtido, regressão e evidência por investigação no [relatório QA](triagem-caos-2026-12-11.md). Nenhuma implementação ou commit pelo QA.

## Tasks

| ID | Severidade | Título | Estado | Responsável pela correção |
| --- | --- | --- | --- | --- |
| QA-07 | P1 | Atualização PWA conta iframe Netlify como segunda aba e bloqueia ativação | resolvido_retestado | desenvolvimento |
| QA-05 | P1 | Badge Netlify intercepta navegação mobile para Finanças e Alcateia | resolvido_retestado | desenvolvimento/operação |
| QA-04 | P2 | Contraste insuficiente em login e filtros de agenda/finanças | resolvido_retestado | desenvolvimento |
| QA-06 | P2 | Estados de carregamento/erro substituem landmark main por role incompatível | resolvido_retestado | desenvolvimento |
| QA-03 | P1 | Criação de Alcateia falha no IP HTTP sem crypto.randomUUID | resolvido_retestado_fallback | desenvolvimento |
| QA-01 | P2 | Seletor de mês financeiro corta o ano em 320px | resolvido_retestado | desenvolvimento |
| QA-02 | P3 | Limpeza de um item usa plural nas mensagens | resolvido_retestado | desenvolvimento |
| PRE-01 | P1 | Definir enforcement do CAS no banco sem caminho de UPDATE direto | resolvido_documental | principal |
| PRE-02 | P1 | Garantir persistência do rate limit nas rejeições de convite | resolvido_documental | principal |
| PRE-03 | P1 | Representar revisões de recorrência sem alterar o histórico | resolvido_documental | principal |
| PRE-04 | P1 | Completar contrato de retry do onboarding e recuperação do convite | resolvido_documental | principal |

### QA-07 — atualização PWA bloqueada pelo iframe do selo

status: resolvido_retestado
severidade: P1
versao: 7d9ee3d, bundle index-BoBdwESs.js
url: https://nossaalcateia-app.netlify.app/entrar
ambiente: Chrome159.0.8154.58 Windows, contexto Playwright novo, uma única página aberta, SW real da produção e selo presente
passos: abrir login, aguardar SW e iframe#nl-badge-frame; inspecionar clients.matchAll no worker e enviar protocolo ATUALIZAR_ALCATEIA com MessageChannel; comparar removendo somente iframe no DOM do contexto isolado.
esperado: uma aba com iframe não é segunda aba; bloquear somente outra janela/aba real, ativar quando só resta a atual.
obtido: clients retorna top-level /entrar e nested about:srcdoc; resposta é outras_abas. Sem iframe, retorna apenas top-level e resposta atualizando. Teste de integração real em .qa/up14 também permaneceu bloqueado após fechar a segunda aba.
impacto: impede atualizar o PWA na produção com o selo, embora o usuário feche todas as outras abas.
evidencia: producao-atualizacao-diagnostico-2026-12-14.json; diagnóstico independente QA e inspeção do principal concordam.
criterio_reteste: manter selo real; uma aba com iframe pode atualizar; duas abas reais bloqueiam; ao fechar segunda, atualização conclui, versão nova carrega e dados/formulários continuam protegidos.

### QA-06 — semântica dos estados de carregamento e erro

status: resolvido_retestado
severidade: P2
versao: 09787b0 e 7d9ee3d
ambiente: Chrome159 Windows, axe4.11, inspeção de src/app/App.tsx
passos: carregar rota lazy /privacidade e inspecionar fallback antes da chegada do chunk; executar regra aria-allowed-role. Inspecionar os retornos de carregando/erro/ambiente indisponível em App.tsx.
esperado: elemento main mantém seu landmark; região de anúncio status/alert fica em descendente com semântica permitida.
obtido: main recebe role=status/alert. Axe confirmou aria-allowed-role em fallback e ausência do landmark main nesse estado; o mesmo padrão é usado nos4 retornos de App.tsx, incluindo erro persistente.
impacto: semântica incorreta para tecnologia assistiva durante espera ou falha. Ausência de h1 apenas no carregamento não é um defeito adicional nesta task.
evidencia: producao-auditoria-2026-12-14.json, entrada privacidade capturada durante fallback, e inspeção do código pelo QA/principal.
criterio_reteste: fallback real com chunk público atrasado mantém main e status; axe sem aria-allowed-role/landmark-one-main; erro controlado mantém main e alert, tentativa novamente acessível.

### QA-05 — navegação mobile coberta pelo badge

status: resolvido_retestado
severidade: P1
versao: 09787b0, bundle index-BYh0oV6x.js
url: https://nossaalcateia-app.netlify.app/compras
ambiente: Chrome 159/Windows; MCP chrome-devtools, 320×844 DPR1 mobile/touch; screenshot complementar Chrome159 Playwright
pre_condicoes: fixture índice3 autenticada
passos: abrir Compras em 320×844; tentar tocar no centro dos links Finanças e Alcateia da barra inferior.
esperado: controles visíveis e atingíveis pelo toque, permitindo navegar.
obtido: iframe#nl-badge-frame “Powered by Netlify” ocupa x123/y780/197×64. Centros dos links Finanças (198,807) e Alcateia (274,807) atingem o iframe via elementFromPoint; links não são os alvos do toque.
impacto: bloqueia navegação de dois módulos principais no mobile.
evidencia: producao-compras-320.png, producao-financas-320.png; inspeção MCP do hit testing, relatório de produção.
criterio_reteste: navegação por toque livre em 320/375/390/768; badge não cobre controles em nenhuma tela, inclusive dialogs e zoom.

### QA-04 — contraste abaixo de AA

status: resolvido_retestado
severidade: P2
versao: 09787b0, bundle index-BYh0oV6x.js
url: https://nossaalcateia-app.netlify.app/entrar, /agenda, /financas
ambiente: Chrome159 Windows, Playwright isolado, axe-core4.11.0, 1440×900, rede normal
passos: abrir login; autenticar fixture3 e abrir Agenda/Finanças; executar axe WCAG AA e inspecionar estilos calculados dos textos sinalizados.
esperado: texto normal com contraste mínimo4,5:1.
obtido: .brand-story p e .brand-foot 4,44:1 (#63716a sobre#edf0e7); botões não selecionados .agenda-tabs 4,41:1 (#63716a sobre#eaf0e5).
impacto: leitura menos acessível; não atende AC-23.
evidencia: producao-auditoria-2026-12-14.json, regra color-contrast em login/agenda/finanças.
criterio_reteste: axe sem violações de contraste nessas telas e demais locais que usam tokens alterados; leitura visual preservada.

### QA-03 — criação pelo IP HTTP

tipo: relato do usuário com causa confirmada pelo desenvolvimento; QA executou somente o build corrigido
severidade: P1
status: resolvido_retestado_fallback
fix_commit: 32c06cda98e666c01433aaad926d39f8a7851390
ambiente: Windows, Chrome 159.0.8154.58 headless isolado, Playwright; viewport 390×844; backend real dedicado com fixture sintética índice 3
url: http://192.168.1.7:4173
passos:
1. Em contexto novo, abrir /entrar pelo IP HTTP e autenticar a fixture de onboarding sem família.
2. Preencher Casa Onboarding QA e clicar Criar Alcateia.
3. Abrir Compras, adicionar QA HTTP Café e recarregar.
esperado: criar família e item sem depender de crypto.randomUUID; item persiste no backend.
obtido_original: segundo relato e diagnóstico do desenvolvimento, criação falhava antes da RPC porque crypto.randomUUID não existe no contexto HTTP não seguro. QA não executou a versão anterior nesta rodada.
reteste: aprovado no escopo curto em 11/12/2026; isSecureContext=false, randomUUID=undefined, getRandomValues=function. RPCs criar_alcateia e adicionar_item retornaram 200; tela de sucesso apareceu; item reapareceu após reload; zero pageerror.
evidencia: [JSON sanitizado](http-rede-local-32c06cd.json), [relatório](reteste-http-rede-local-2026-12-11.md), [captura](http-rede-local-32c06cd.png).
limitacao: MCP chrome-devtools bloqueado por perfil já em uso; requisito de executar via MCP não satisfeito nesta rodada. Fallback autorizado pelo principal. Não encerrou processos/sessões existentes.
residuo: fixture estável índice 3 agora pertence a Casa Onboarding QA, com item QA HTTP Café; mantidos para reset restrito posterior. Nenhuma conta excluída ou e-mail enviado.

### QA-01 — ano truncado no seletor financeiro

tipo: defeito visual reproduzido
severidade: P2
status: resolvido_retestado
owner_role: desenvolvimento
versao: frontend de ffe85c247dc88b0a02d0404b18e4d57e660aee19; a738005 posterior alterou somente documentos, conforme informado pelo principal
url: http://127.0.0.1:4173/financas
ambiente: Chrome 158.0.0.0, Windows 10 x64; MCP chrome-devtools; viewport 320×740, DPR 1, mobile/touch; idioma pt-BR
pre_condicoes: conta sintética autenticada com família; mês dezembro/2026
passos:
1. Abrir Finanças autenticado.
2. Emular viewport 320×740.
3. Inspecionar o mês entre as duas setas.
esperado: mês e ano completos legíveis; ambos são necessários para identificar o período financeiro.
obtido: campo nativo de mês tem 176px e mostra “dezembro de 20”, cortando o restante do ano sob o ícone. O valor DOM é 2026-12. Não existe overflow da página, por isso uma checagem apenas de scrollWidth não detecta o defeito.
impacto: pessoa não consegue confirmar visualmente o ano selecionado em tela estreita.
evidencia: [financas-320-1112.png](financas-320-1112.png), screenshot MCP salvo sem alteração via Node; comparação em 375px exibiu ano completo, campo 231px.
criterio_reteste: ano completo em 320px/375px, setas e calendário acessíveis, navegação anterior/próximo mantém estado e foco, nenhuma rolagem horizontal.
fix_commit: aad1e0e, incluído no build 277180f98bfb2b0b0d1b6dc5a00254ed7faba252
reteste: aprovado em 11/12/2026 via MCP, contexto limpo; dezembro de 2026 completo em 320 e 375px, campo com 280 e 335px; screenshots de reteste no relatório.
regressao: setas mudaram dezembro→novembro→dezembro, foco permaneceu na seta acionada; sem overflow horizontal nas duas larguras. Sem ampliação para outros cenários.

### QA-02 — pluralização da limpeza

tipo: defeito de texto reproduzido
severidade: P3
status: resolvido_retestado
owner_role: desenvolvimento
versao: mesmo frontend de QA-01
url: http://127.0.0.1:4173/compras
ambiente: Chrome 158/Windows; desktop 1446×665, MCP chrome-devtools; backend sintético real
pre_condicoes: lista contém exatamente um item comprado
passos:
1. Criar um item e marcá-lo comprado.
2. Acionar Limpar itens comprados.
3. Ler confirmação, confirmar e ler sucesso.
esperado: “1 item sairá da lista” e “1 item removido”, com plural somente para duas ou mais unidades.
obtido: confirmação mostra “1 itens sairão da lista” e sucesso “1 itens removidos.”
impacto: erro de linguagem em ação frequente; não impede operação nem corrompe dados.
evidencia: snapshot MCP do diálogo Limpar itens comprados e status após confirmação na rodada de 11/12; relatório local registra sequência e item sintético QA 1112 Arroz.
criterio_reteste: validar mensagens com 1 e 2 itens; resultado da limpeza e desfazer preservados.
fix_commit: 277180f98bfb2b0b0d1b6dc5a00254ed7faba252
reteste: aprovado em 11/12/2026 via MCP; confirmação/sucesso/desfazer exibiram “1 item sairá”, “1 item removido.” e “1 item restaurado.”; com dois itens, plural correto nas três mensagens.
regressao: criação/marcação/limpeza/desfazer com 1 e 2 itens reais de teste; registros reapareceram e progresso voltou a 1/1 e 2/2. Os dois itens do reteste foram limpos ao final e sessão encerrada.

### PRE-01 — enforcement do CAS

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção dos documentos locais, sem aplicativo, navegador ou URL; base Git Hello World, documentos ainda em preparação
evidencia: docs/arquitetura.md, matriz de acesso linhas 60–65 e operação atualizar_registro linha 77; docs/qualidade.md AC-10
passos:
1. Ler a matriz que permite UPDATE ao membro com a observação CAS.
2. Ler a RPC de atualização que compara version_esperada.
3. Procurar um contrato que impeça UPDATE direto pela Data API sem essa comparação.
esperado: um mecanismo obrigatório no servidor, escolhido explicitamente, impede gravação que ignore ou falsifique a versão esperada.
obtido: o desenho permite UPDATE direto e descreve CAS na operação, mas não escolhe trigger de comparação obrigatória nem nega UPDATE direto para obrigar RPC. RLS de associação, por si só, não estabelece o protocolo de versão.
impacto: uma implementação fiel mas incompleta pode permitir sobrescrita por cliente antigo ou chamada REST direta.
correcao_sugerida: escolher RPCs de domínio como único caminho de escrita com policy/grant direto negado, ou especificar trigger/contrato verificável que torne CAS obrigatório em toda escrita. Definir exceções de manutenção exclusivamente servidor.
criterio_reteste: matriz, operações e testes concordam; incluir teste futuro de PATCH direto sem versão e com versão obsoleta, sem mutação aceita.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; arquitetura agora revoga DML direto, aplica policies false e exige RPCs específicas com CAS obrigatório; AC-10 inclui bypass por DML direto.
regressao: matriz e operação de atualização relidas; nenhuma aprovação de runtime, testes SQL/E2E continuam planejados.

### PRE-02 — persistência do rate limit

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção documental local; nenhum banco foi exercitado
evidencia: docs/arquitetura.md, tentativas_convite linha 38 e entrar_com_convite linha 75; docs/qualidade.md AC-03
passos:
1. Ler a gravação de contador por usuário e a RPC transacional de entrada.
2. Seguir o caso de convite inválido/expirado ou limite excedido.
3. Procurar a definição de retorno de rejeição e a fronteira de commit do contador.
esperado: tentativas rejeitadas contam de forma durável, incluindo chamadas diretas e concorrentes; janela/limite e resposta são definidos.
obtido: o plano não distingue retorno de negócio de exceção SQL, nem especifica limite/janela. Se contador e RAISE ocorrerem na mesma transação ou bloco revertido, o contador pode ser revertido.
impacto: proteção contra força bruta pode existir apenas nominalmente.
correcao_sugerida: persistir tentativa e retornar resultado tipado de rejeição sem abortar a transação, ou usar limiter durável fora da transação de ingresso. Definir limite/janela, lock atômico e política para falhas inesperadas; evitar manter contador em bloco que será revertido.
criterio_reteste: contrato define commit/retorno; AC-03 testa n rejeições consecutivas, n+1 bloqueada, concorrência e janela encerrada, inspecionando contador persistido.
fonte_tecnica: https://www.postgresql.org/docs/current/plpgsql-control-structures.html#PLPGSQL-ERROR-TRAPPING — alterações persistentes dentro de bloco revertido por exceção são desfeitas.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; contrato fixa cinco tentativas por janela de 15 minutos, sexta bloqueada, UPSERT/lock e erro esperado retornado sem rollback. AC-03 inclui concorrência, janela e falha inesperada.
regressao: contador, operação de entrada e critério AC-03 relidos; comportamento SQL real continua pendente de implementação/testes.

### PRE-03 — histórico de séries recorrentes

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção documental local; nenhuma execução de agenda
evidencia: FEATURE-PREPARATION.md linha 44; docs/arquitetura.md entidades lembretes/conclusoes_lembrete linhas 41–42; docs/qualidade.md AC-13
passos:
1. Imaginar série mensal ancorada no dia 31 com ocorrência concluída em janeiro e pendente em fevereiro.
2. Aplicar a regra de editar somente ocorrências futuras, mudando título e data a partir de março.
3. Comparar com o modelo de uma única linha mutável de lembrete e conclusões contendo apenas referência/data.
esperado: ocorrências passadas mantêm identidade, data, título e regra válidos; alterações futuras não criam sobreposição, apagam atraso nem invalidam conclusão.
obtido: o modelo não contém revisão com vigência, corte/encadeamento de série ou snapshot suficiente para cumprir a regra. Também não define o destino das ocorrências anteriores pendentes após edição.
impacto: histórico pode mudar retroativamente e conclusões podem deixar de corresponder à regra atual.
correcao_sugerida: escolher versão de série com vigência ou encerrar a série antiga e criar sucessora atomicamente, preservando ocorrências antigas. Definir corte, identidade de ocorrência e política de pendentes; alinhar exportação .ics.
criterio_reteste: entidades, fluxo e AC-13 descrevem caso de edição futura após conclusão, pendência antiga, mudança de dia/fuso e encerramento, sem mutação retroativa.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; versões têm vigência sem sobreposição, corte hoje/futuro, conclusões com identidade estável/snapshot e atrasados anteriores mantidos. Exportação por ocorrência evita RRULE incompatível com vigências. AC-13 e diagrama correspondem ao modelo.
regressao: entidades, operação editar_serie, corte, desfazer e AC-13 relidos; cálculos e exportação reais continuam pendentes de implementação/testes.

### PRE-04 — retry do onboarding

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção documental local; nenhuma chamada Auth/RPC
evidencia: docs/arquitetura.md convites linha 37 e criar_alcateia/entrar_com_convite linhas 74–75; docs/qualidade.md AC-02 e AC-03
passos:
1. Considerar criar_alcateia concluída no banco, mas resposta perdida antes de chegar ao cliente.
2. Repetir mesmo identificador de operação e verificar onde esse identificador/resultado fica persistido.
3. Considerar que o código só foi retornado uma vez e só o hash é armazenado.
4. Repetir entrar_com_convite após sucesso com resposta perdida, quando usuário já está associado e convite consumido.
esperado: retry recupera associação/criação existente sem duplicação nem falso erro; código perdido tem recuperação explícita segura; repetir chave com payload diferente é rejeitado.
obtido: não há persistência/escopo do identificador de criação no modelo, regra de reexecução de entrada ou fluxo para código perdido. “Retornar resultado existente” não pode reproduzir em claro um código armazenado somente como hash.
impacto: criação/entrada pode ser confirmada no banco e exibida como falha ao usuário, com convite inicial inacessível ou duplicações em implementações alternativas.
correcao_sugerida: definir chave e persistência mínimas de idempotência por usuário/operação, payload fingerprint e resposta recuperável; retry de entrada já concluída retorna vínculo próprio. Para convite perdido, retornar família com indicação de gerar/revogar convite, sem reconstruir segredo nem criar novos convites em todo retry.
criterio_reteste: AC-02/03 cobrem perda da primeira resposta, retry mesmo/diferente payload, retorno de vínculo já aceito e recuperação do convite perdido.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; operacoes_onboarding persiste chave por usuário/operação, fingerprint e IDs na mesma transação. Criador é imutável; payload divergente é negado; retry recupera vínculo próprio sem restaurar removido; convite perdido exige regeneração explícita com revogação anterior. AC-02/03 cobrem os casos.
regressao: matriz privada, diário, criação, entrada, limiter e critérios AC-02/03 relidos; teste de perda de resposta real continua pendente.

## Gate para CAOS

status: liberado_producao_escopo_executavel_2026_12_14
versao: app2b624c2 / index-yb-e3we2.js; landing9629c49
motivo: zero tasks de defeito abertas após correções e retestes, QA independente via MCP+Chrome isolado e integração complementar revisada. Rodada CAOS pode iniciar agora nas fixtures sintéticas; seus achados exigem triagem e regressão QA. Permanecem limites físicos/externos e não há aprovação de piloto público/G4.
