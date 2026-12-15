# Triagem e regressão final após CAOS — 15/12/2026

**Aprovado no escopo executado: nenhuma nova task de defeito, zero tasks abertas.** CAOS foi encerrado antes desta triagem; não houve testes concorrentes sobre o lote. G3 encerrado na cobertura executável, sem aprovação de G4/piloto público ou certificação de dispositivos físicos.

Versão2b624c2, bundle index-yb-e3we2.js confirmado no navegador, URL https://nossaalcateia-app.netlify.app. Chrome159.0.8154.58 Windows, viewport390×844 com toque emulado. Somente contas descartáveis0/1 do lote `.qa/privacy-credentials.json`, família CAOS15 Casa. MCP chrome-devtools list_pages foi tentado e bloqueado por perfil em uso; Chrome/Playwright isolado autorizado foi utilizado. Nenhum processo existente foi encerrado.

## CAOS15-I01 — nome da casa aparentemente oculto

Severidade: não atribuída; falha de seletor descartada como defeito de produto.

Passos: autenticar descartável0, abrir Compras em390px, enumerar elementos com texto exato CAOS15 Casa e suas caixas; verificar o nome dentro de main.

Esperado: nome da família visível no layout mobile. Obtido: STRONG da sidebar desktop tem caixa oculta, enquanto SPAN.eyebrow do main está visível. O `.first()` exploratório selecionava a cópia desktop. O teste independente do nome dentro de main passou. Não há necessidade de alteração no produto.

## CAOS15-I02 — toque na borda após mudança de ordem

Severidade: não atribuída; coordenada obsoleta do roteiro descartada como defeito.

Passos: localizar CAOS15 Feijão, estabilizar rolagem, medir caixa atual, conferir elementFromPoint e tocar a2px da borda esquerda no meio vertical; aguardar RPC200/estado final. Repetir com nova caixa na borda direita.

Esperado: cada toque que atinge o botão alterna o estado; caixa acompanha reordenação. Obtido: caixa48×48 moveu de y397,67 para y610,77 após a primeira marcação. Os dois pontos recalculados atingiram o checkbox; estado false→true→false, ambas RPCs200. Reutilizar y anterior era a causa do segundo toque sem efeito no teste exploratório. Nenhuma perda de dados observada.

## CAOS15-I03 — resposta perdida depois da gravação

Severidade: não atribuída; regressão aprovada.

Passos: abrir a segunda conta em contexto separado; preencher QA15 Resposta perdida na primeira; encaminhar RPC real ao servidor, aguardar HTTP200, desligar apenas a rede do primeiro contexto e descartar sua resposta. Conferir mensagem e registro na segunda conta antes de reconectar. Reenviar texto preservado e recarregar ambas.

Esperado: falha de transporte informada, retry idempotente, nenhuma duplicação. Obtido: alerta “Não foi possível conectar. Confira sua conexão e tente novamente.”, segunda sessão já via exatamente um item. Após reconectar houve2tentativas com a mesma chave de item, e ambos os reloads mostraram exatamente um registro. Não foi usada resposta falsa de sucesso nem backend simulado. Zero exceções de página.

## Evidências e parecer

[JSON sanitizado](triagem-caos-producao-2026-12-15.json), [roteiro executado](triagem-caos-producao.mjs), [relatório CAOS revisado](caos-producao-2026-12-15.md). ESLint do roteiro e diff-check passaram. Os números de rajadas, navegação, agenda e finanças do CAOS foram revisados documentalmente, sem repetir toda a bateria nem atribuir suas execuções ao QA.

Nenhuma correção de produto foi necessária nesta etapa. CAOS15 Feijão terminou desmarcado; QA15 Resposta perdida permaneceu como único registro novo da triagem na família descartável. Contas/família preservadas, lote liberado ao principal para limpeza restrita. Nenhum e-mail enviado, conta estável ou dado real acessado.

O fechamento se limita ao ambiente e cenários executados. Safari/iOS/VoiceOver, teclado e multitoque físicos, instalação em aparelho, importação manual ICS, zoom nativo200%, e-mail e requisitos jurídicos/operacionais continuam com os limites registrados no QA de produção. Não houve certificação de suporte físico ou liberação do piloto público.
