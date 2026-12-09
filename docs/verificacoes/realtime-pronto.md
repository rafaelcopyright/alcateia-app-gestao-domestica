# Esperar a assinatura do banco

09/12/2026: teste de API financeira recebeu SUBSCRIBED, gravou dados corretamente e não recebeu eventos. RLS, grants e publicação estavam corretos. A versão instalada de realtime-js documenta que a entrada no canal pode anteceder a ativação de Postgres Changes. Isso também é descrito no [guia oficial de diagnóstico](https://supabase.com/kb/troubleshooting/realtime-postgres-changes-troubleshooting).

O canal agora usa `config.postgres_changes_options.wait: true`, disponível na versão fixada de supabase-js. O SDK só comunica SUBSCRIBED após confirmação da assinatura; o hook então revalida o snapshot. Não usa atraso arbitrário nem remove filtros/RLS. Dois ensaios HTTP reais passaram após a mudança: eventos recebidos pelo membro, nenhum pelo usuário de outra família, CAS e idempotência preservados.

Essa correção trata a prontidão da conexão; é independente da corrida de primeira leitura documentada em `revalidacao-inicial.md`. Falhas iniciais de conexão continuam visíveis no estado de sincronização; a aplicação não promete entrega de eventos durante desconexão, mas revalida ao reconectar.

Typecheck, lint, build, 108 unitários e 12 E2E passaram após a mudança, incluindo reconexão e cleanup. p95 de compras no ensaio: 827,05 ms (duas sessões) e 543,95 ms (cinco sessões), ambos dentro da meta neste ambiente.
