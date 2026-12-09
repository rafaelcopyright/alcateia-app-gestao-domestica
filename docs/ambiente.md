# Ambiente de desenvolvimento

Projeto dedicado criado mediante autorização do usuário em 09/12/2026: Alcateia, organização Rafa Copyright, região sa-east-1 (São Paulo), ref `nfytqeddgkiwzkuhtnjw`.

[Painel do projeto](https://supabase.com/dashboard/project/nfytqeddgkiwzkuhtnjw)

Estado verificado: ACTIVE_HEALTHY; PostgreSQL 17.12. Consulta de conectividade executada e esquema public inicialmente vazio. Nenhum outro projeto foi alterado.

CLI Supabase 3.5.0 fixada no package-lock. A versão gera `supabase/config.jsonc`, substituindo o caminho config.toml previsto no plano. Configuração local não implica aplicação automática das configurações Auth no projeto hospedado.

Variáveis do frontend: VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY, em `.env.local` ignorado pelo Git. Copiar os nomes de `.env.example` para outros ambientes. Nunca usar service_role/secret key no cliente. Somente publishable key foi obtida.

Migrações são criadas com `npx supabase migration new <nome>` e aplicadas ao projeto dedicado pelo MCP Supabase; o SQL local é a fonte versionada. Testes SQL usam transações com rollback e dados sintéticos. Não há Docker disponível neste ambiente; stack local e restauração continuam pendentes, sem simulação.

Antes de piloto externo: configurar SMTP, URLs de confirmação/recuperação HTTPS, hospedagem, limites Auth/IP e política real de backups. O ambiente atual é de desenvolvimento, não produção liberada.
