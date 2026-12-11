# Fila QA — Alcateia

owner_role: qa
status: qa_local_parcial_achados_retestados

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
| QA-03 | P1 | Criação de Alcateia falha no IP HTTP sem crypto.randomUUID | resolvido_retestado_fallback | desenvolvimento |
| QA-01 | P2 | Seletor de mês financeiro corta o ano em 320px | resolvido_retestado | desenvolvimento |
| QA-02 | P3 | Limpeza de um item usa plural nas mensagens | resolvido_retestado | desenvolvimento |
| PRE-01 | P1 | Definir enforcement do CAS no banco sem caminho de UPDATE direto | resolvido_documental | principal |
| PRE-02 | P1 | Garantir persistência do rate limit nas rejeições de convite | resolvido_documental | principal |
| PRE-03 | P1 | Representar revisões de recorrência sem alterar o histórico | resolvido_documental | principal |
| PRE-04 | P1 | Completar contrato de retry do onboarding e recuperação do convite | resolvido_documental | principal |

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

status: nao_liberado
motivo: QA-01/QA-02 resolvidos/retestados e QA-03 aprovado por fallback autorizado, mas cobertura parcial não encerra G2. Requisito MCP pendente na rodada HTTP por bloqueio do perfil. SMTP/HTTPS e redirect hospedado, aviso/backup, importação ICS, Safari físico e demais cenários não executados continuam pendentes. Não há aprovação global.
