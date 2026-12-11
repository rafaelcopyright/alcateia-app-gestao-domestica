# Reteste dirigido — criação pelo IP HTTP

Commit corrigido: `32c06cda98e666c01433aaad926d39f8a7851390`. Resultado: **aprovado no escopo de criação de família + item**. Sem aprovação global e sem liberação CAOS.

## Ambiente e execução

- URL: http://192.168.1.7:4173; contexto novo, sem sessão/cache prévios.
- Chrome 159.0.8154.58, Windows, headless via Playwright, viewport 390×844.
- Bundle carregado: `/assets/index-BitpZfrz.js`.
- Backend real dedicado; somente credencial sintética estável índice 3, inicialmente sem família. Nenhuma credencial, sessão ou convite incluído na evidência.
- MCP chrome-devtools falhou em listar/abrir página porque o perfil já estava em uso. Principal autorizou Chrome isolado. **O requisito MCP não foi satisfeito nesta rodada.** Nenhum processo ou sessão do usuário foi encerrado.

## Resultado observado

1. Login levou ao onboarding sem família.
2. Contexto confirmou `isSecureContext=false`, `typeof crypto.randomUUID=undefined` e `typeof crypto.getRandomValues=function`.
3. Criar **Casa Onboarding QA** exibiu “Sua Alcateia está pronta.”; RPC `criar_alcateia` retornou HTTP 200.
4. Em Compras, adicionar **QA HTTP Café** por Enter retornou HTTP 200 em `adicionar_item`.
5. Recarregar preservou o item visível no DOM. Não houve `pageerror` em toda a sequência.

O defeito original foi relatado pelo usuário e diagnosticado pelo desenvolvimento. Este QA retestou o build corrigido; não reproduziu o build antigo. A mudança de helper não foi simulada: o navegador realmente não disponibilizava `randomUUID` no IP HTTP.

Evidências: [resultado JSON sanitizado](http-rede-local-32c06cd.json), [captura pós-reload](http-rede-local-32c06cd.png) e [roteiro executado](reteste-http-rede-local.mjs). O roteiro não deve ser reexecutado sem restaurar a pré-condição da fixture; ele cria família/item. A captura não substitui a confirmação DOM/API registrada no JSON.

## Limites e estado final

Família sintética e item foram deixados para reset restrito posterior autorizado ao principal. A conta estável não foi excluída. Apenas o Chrome criado pelo teste foi fechado ao terminar.

Não foram testados envio de e-mail, redirecionamento hospedado, HTTPS/PWA, contas reais, novos fluxos ou esforço. O redirect `localhost:3000` continua pendente de configuração no painel Supabase, conforme [diagnóstico do desenvolvimento](../verificacoes/http-rede-local.md); este reteste não o valida. Coberturas e gates anteriores permanecem inalterados.
