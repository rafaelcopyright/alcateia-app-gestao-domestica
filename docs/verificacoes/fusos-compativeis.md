# Fusos aceitos pelo banco e pelo navegador

09/12/2026: identificado que `pg_timezone_names` inclui Factory e árvores posix, que não representam identificadores portáveis para o Intl usado pela interface. `Factory` reproduziu RangeError no runtime local; configurações antes aceitavam esse valor no PostgreSQL, podendo impedir a exibição da agenda.

Service de configuração agora valida e normaliza o fuso com Intl antes de enviar. RPC e constraints em alcateias/versoes_lembrete recusam Factory e prefixos posix/right, mantendo nomes conhecidos pelo PostgreSQL. Não havia registros incompatíveis; nenhum dado foi convertido. Migration local alinhada à versão efetivamente aplicada pelo MCP.

SQL transacional passou: entradas incompatíveis recusadas pela RPC e constraint; UTC e America/Sao_Paulo aceitos com CAS. Seis testes unitários validaram nomes incompatíveis, espaços e aliases; suíte total com 75 unitários passou. Advisor após migration mantém somente o aviso preexistente de proteção contra senhas vazadas desativada, registrado em T06E.

Typecheck, lint, build e os dois E2E administrativos passaram, incluindo tentativa de salvar Factory/posix e regressão de concorrência/último administrador.
