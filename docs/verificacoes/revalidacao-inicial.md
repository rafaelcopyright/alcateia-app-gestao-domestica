# Corrida entre primeira leitura e atualização

09/12/2026: durante T15 houve um timeout E2E no qual a segunda sessão permaneceu com agenda vazia após criação. Cinco novas execuções passaram; não havia instrumentação suficiente na primeira ocorrência para atribuir definitivamente sua causa.

A revisão encontrou uma corrida reproduzível no cache: `invalidateQueries` reaproveita uma leitura inicial em andamento quando ainda não existe data no cache. Se essa leitura antecede a alteração, sua resposta antiga pode encerrar a revalidação sem nova leitura. Teste unitário usando QueryClient/QueryObserver reais e uma promessa controlada reproduziu o erro (esperado lembrete novo, recebido vazio).

`revalidarDadosFamilia` cancela leituras desse usuário/família antes de invalidar e buscar novamente. Não cancela mutações nem queries de outros escopos. O teste passou após a correção, assim como typecheck, lint, build e 59 testes unitários. O E2E agora registra metadados de WebSocket/HTTP em caso de falha, sem tokens ou conteúdo familiar, para diagnosticar eventual recorrência.

Regressão final: 11 E2E passaram, incluindo agenda, cinco sessões, compras, onboarding, administração, reconexão, isolamento e cleanup. p95 de compras: 683,31 ms com duas sessões/50 operações; 541,46 ms com cinco sessões/50 renderizações. Medidas do ambiente descrito nos JSONs, sem extrapolação para todas as redes.
