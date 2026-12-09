# Alinhamento do histórico de migrations

09/12/2026: os seis arquivos locais foram renomeados para as versões retornadas por `list_migrations` no projeto Alcateia. O MCP atribui o timestamp na aplicação; o CLI atribui na criação local. Manter ambos divergentes faria o CLI tratar scripts já aplicados como novos.

Hashes SHA-256 antes/depois iguais para cada arquivo; nenhum SQL reaplicado nem histórico remoto alterado. Referências Markdown atualizadas. Em aplicações futuras via MCP, conferir a versão registrada e alinhar o arquivo local antes do commit. Não executar `db push` com diferenças não explicadas.

T21A: nove versões locais conferidas com o ledger remoto, incluindo 20261209062250_exportar_dados_autorizados.sql.
