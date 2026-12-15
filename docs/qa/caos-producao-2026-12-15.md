# CAOS em produção em 15/12/2026

Após liberação do QA, o MCP chrome-devtools abriu https://nossaalcateia.netlify.app e seguiu o botão para https://nossaalcateia-app.netlify.app/entrar. Confirmou HTTPS, título do login e pacote index-yb-e3we2.js, correspondente a 2b624c2. Página de apresentação em 9629c49. A bateria autenticada usou Chrome 159.0.8154.58 isolado no Windows com Playwright e CDP, duas contas descartáveis sem família prévia e dados CAOS15. Não foram usados usuários estáveis ou dados pessoais.

## Resultados

| Cenário | Resultado verificado |
| --- | --- |
| Criação e convite | 25 cliques DOM em criar produziram uma chamada. Outros 25 em gerar convite e 25 em entrar produziram uma chamada de cada tipo. A exportação confirmou CAOS15 Casa com dois membros. |
| Compras | 50 cliques DOM em adicionar CAOS15 Feijão geraram uma inclusão. Dez rajadas de dez cliques alternando a conta escritora convergiram em ambas as telas após cada rajada. Um item correspondente após recarga. |
| Limpeza concorrente | Uma conta abriu a confirmação e a outra desmarcou. Vinte cliques em confirmar preservaram o item. Após remarcar, vinte confirmações e vinte desfazeres restauraram o item uma vez. |
| Agenda | 30 cliques para salvar CAOS15 Dentista, 20 para concluir e 20 para reabrir. Uma chamada de cada operação e uma ocorrência em Pendentes ao fim. |
| Finanças | 20 envios com 0,001 foram rejeitados. Com 0,25, 30 cliques para salvar e 20 para pagar produziram uma criação e uma marcação. Após recarregar, uma despesa paga de R$ 0,25. |
| Privacidade | 20 cliques em excluir família abriram um diálogo cancelado por Escape. 25 cliques em exportar e 20 em baixar geraram uma chamada de exportação. JSON da conta correta com dois membros e dois itens de compra. |
| Navegação | 30 mudanças entre Agenda, Finanças e Compras e dez ciclos de voltar e avançar terminaram com formulário de compras acessível. |
| Rede | O roteiro encaminhou a inclusão CAOS15 Conexao ao servidor real, recebeu HTTP 200, desligou a rede do contexto e descartou a resposta antes de entregá-la ao app. Houve alerta de conexão. Após reconectar já havia um registro. Reenviar o mesmo texto preservado e recarregar manteve um registro. |
| Gestos | Dez rolagens alternadas em cada dimensão 320×740, 390×844, 844×390 e 768×844 sem estouro horizontal. Dois toques emulados a 2 px das bordas laterais alternaram o item. CDP enviou dois ponteiros simultâneos em movimento de abertura e soltura. A recarga mostrou o item e não houve exceção de página. |

## Triagem solicitada

O [JSON de evidências](caos-producao-2026-12-15.json) conserva duas asserções exploratórias com resultado falso. Em 390×844, o primeiro elemento com o nome da casa estava oculto. A contagem de dois integrantes havia passado e o JSON exportado confirmou nome e vínculos. Na primeira rodada de bordas, o segundo toque usou a caixa anterior à reordenação da lista. Esperava-se alternância, mas o item observado permaneceu desmarcado. Ao recalcular a caixa após cada mudança e verificar o alvo com elementFromPoint, ambas as bordas funcionaram. Não houve perda de registros. Encaminhados ao QA sem gravidade de defeito atribuída pelo CAOS.

O primeiro ensaio de convite usou um seletor exato incompatível com o nome acessível composto. Foi refeito com o botão correto. Os números da tabela correspondem às fases concluídas. Os cliques DOM são tentativas locais e não representam igual volume de gravações. Os contadores de WebSocket abrangem recargas e contextos distintos, sem inferência sobre vazamentos prolongados.

Não houve falha de produto confirmada nesta amostra. A emulação não certifica gestos físicos, teclado móvel, Safari ou instalação em aparelho. O teste destrutivo nessa etapa parou na confirmação. Contas e família descartáveis ficaram para limpeza restrita pelo principal após a triagem.
