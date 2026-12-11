# Triagem QA após CAOS dirigido

Resultado: **nenhum defeito confirmado nas duas investigações**. Rodada antecipada explicitamente autorizada pelo usuário (“Executa o Caos”); QA iniciou somente após CAOS confirmar encerramento. Não equivale a aprovação global, conclusão de G2 ou liberação de produção.

HEAD d243601, frontend 32c06cd; http://192.168.1.7:4173. Chrome 159.0.8154.58 headless, Windows, Playwright isolado; viewport 390×844 no offline e 768×844 no toque. Tentativa MCP `list_pages` retornou perfil em uso; fallback autorizado. Nenhuma sessão/processo existente foi encerrado, nenhum usuário real acessado, nenhuma conta excluída e nenhum e-mail enviado.

## CAOS-I01 — offline após quantidade inválida

Severidade proposta: P2 se confirmado. Estado: **não reproduzido; amostra encerrada sem task de implementação**. A causa da ausência de alerta observada pelo CAOS não pôde ser determinada; não se atribui automaticamente a sincronização do roteiro. Reabrir se houver nova ocorrência acompanhada do DOM, estados do formulário e tráfego.

Passos executados na lista sintética `CAOS 1797028070353`:

1. Preencher nome com 10.005 caracteres, substituir por CAOS Quantidade, expandir quantidade, preencher -1 e pressionar Enter.
2. Aguardar mensagem de quantidade inválida, limpar quantidade e nome, confirmar envio habilitado.
3. Ativar offline no contexto, confirmar `navigator.onLine=false`, preencher QA CAOS OFFLINE e pressionar Enter.
4. Capturar DOM/validação/estado do botão após 1,2 segundo; clicar Adicionar e capturar novamente.
5. Reconectar, recarregar, reselecionar lista e verificar itens.
6. Repetir quatro vezes; na quarta, limpar o CAOS Arroz comprado e desfazer a limpeza antes de repetir o erro de quantidade.

Esperado: erro offline claro, campo editável e texto preservado, nenhuma escrita/reenvio. Obtido nas quatro repetições: alerta “Você está sem conexão. Conecte-se para salvar alterações.” tanto por Enter quanto clique, campo editável, botão habilitado, texto preservado e zero requisições adicionar_item. Após reconexão/reload, somente CAOS Arroz permaneceu. Sem pageerror.

Regressão pertinente: mensagem de quantidade inválida, recuperação do formulário, caminhos Enter/clique, reconexão sem fila, limpeza/desfazer. Não foi repetida a bateria inteira de rajadas/concorrência anterior; uma primeira execução exploratória com três repetições também passou, mas a evidência final registra apenas as quatro repetições da última execução.

## CAOS-I02 — toque no canto

Severidade proposta: P2 se confirmado. Estado: **descartado como defeito com evidência de hit testing**.

Passos: estabilizar rolagem, obter caixa 48×48 do checkbox CAOS Arroz, registrar `document.elementFromPoint` antes de tocar em x+2/y+2, no centro e a 2px das quatro bordas em seus pontos médios.

Esperado: pontos que atingem o botão alternam o estado; ponto externo não dispara ação. Obtido: canto atingiu `DIV.shopping-item-row` (`closest('[role=checkbox]')=false`) e não alternou. Centro e quatro bordas atingiram o botão ou seu descendente e alternaram o estado em cada caso. O arredondamento de `.purchase-check` explica o ponto externo; não foi necessário atribuir o resultado à rolagem. Sem pageerror ou ação indevida.

Regressão pertinente: marcação/desmarcação por toque emulado no centro e quatro bordas, estado habilitado após operação e reload final. Isso não comprova toque físico, pinça ou multitoque.

## Evidências e estado final

[JSON sanitizado](triagem-caos-2026-12-11.json) e [roteiro](triagem-caos.mjs). O roteiro exige conta/fixture e não deve ser executado contra usuários reais.

Lista CAOS final conservada, com um CAOS Arroz. O último reload registrou o item **desmarcado**; a tentativa de restaurar marcação no final do roteiro não aguardou resposta de gravação antes de recarregar, portanto não foi considerada validação de persistência dessa restauração. Não inferir defeito do app dessa etapa auxiliar. Não foram criados itens de teste offline. Mercado/QA HTTP Café não foram modificados; demais resíduos CAOS anteriores permanecem para limpeza restrita posterior.

Não houve alteração no produto nem necessidade de correção decorrente desta triagem. Coberturas globais pendentes, SMTP/redirect/HTTPS, dispositivos físicos e requisito MCP continuam abertos como limitações de validação.
