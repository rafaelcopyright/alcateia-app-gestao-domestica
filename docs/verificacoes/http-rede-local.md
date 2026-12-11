# Falha no onboarding por HTTP — 11/12/2026

Relato do usuário: confirmação redirecionou a localhost:3000; login funcionou, criação com Alcateia e Alça teia falhou genericamente.

Reprodução no endereço HTTP 192.168.1.7:4173: isSecureContext=false, crypto.randomUUID indisponível, getRandomValues disponível. O onboarding chamava randomUUID antes da RPC. Outras ações e criação de canais também dependiam da API, portanto foram migradas para criarIdentificador, com UUID v4 e entropia criptográfica via getRandomValues como alternativa. Não usa Math.random.

Verificação: tipagem/lint/build passaram; 117 unitários passaram. E2E pelo IP HTTP real passou em 11,9s: criou ambas as famílias com conta sintética, adicionou item, recarregou com persistência e excluiu apenas as famílias de teste. Conta real do usuário não foi alterada. Executar com ALCATEIA_TEST_URL e fixture 4 sem família.

Logs Supabase consultados nas últimas 24h: auditoria contém login/logout, user_signedup e user_confirmation_requested; endpoints signup/token com sucesso e verify com redirecionamento. Não havia requisição criar_alcateia nessa janela antes do teste. Consulta agregada indicou um cadastro não fixture recente confirmado/com login, sem família. Nenhum e-mail, senha ou token registrado nesta evidência.

Não existe coleta centralizada de erros do navegador: uma exceção anterior ao fetch não aparece no log do backend. Isso é uma lacuna de observabilidade, não ausência de logs Auth.

Redirecionamento permanece pendente no projeto hospedado: conector não expõe atualização de Auth e painel exige login. Em Authentication > URL Configuration, para este teste doméstico, Site URL deve ser http://192.168.1.7:4173; autorizar exatamente http://192.168.1.7:4173/entrar, /convite e /redefinir-senha (cada uma como URL completa). Preservar demais URLs legítimas; substituir essas entradas pelo domínio HTTPS quando definido. Link antigo pode continuar com o destino antigo; testar novo cadastro/recuperação depois de salvar. Alterar config.jsonc local não altera automaticamente o projeto hospedado.

Referências: [redirects Supabase](https://supabase.com/docs/guides/auth/redirect-urls), [randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID), [getRandomValues](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues). QA global continua parcial e CAOS não executado.
