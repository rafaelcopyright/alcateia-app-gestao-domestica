# Integração em produção em 14/12/2026

O desenvolvimento executou testes complementares ao [QA independente](producao-2026-12-14.md). Usamos o PWA em https://nossaalcateia-app.netlify.app e o Supabase do Alcateia com famílias sintéticas. Adaptamos cópias temporárias dos testes de tests/e2e para apontar todas as sessões ao HTTPS, separar artefatos locais e usar contas descartáveis nos cenários destrutivos. As cópias e credenciais ficaram fora do Git. As baterias ocorreram em etapas, sem repetir toda a suíte a cada publicação.

## Antes das correções, versão 09787b0

- Administração e agenda passaram nas edições simultâneas, proteção do último administrador, revogação do convite, histórico, recorrência e leitura do arquivo ICS. A importação em calendário externo continua pendente.
- Compras, sincronização entre usuários, isolamento de outra família, limpeza de canais, orçamento, filtros, centavos e conflitos passaram. A asserção antiga de plural em modo-compras foi corrigida em 22ddce0 e a bateria passou no reteste.
- [Duas sessões](latencia-compras.json) registraram p95 de 626 ms em 50 operações. [Cinco sessões](latencia-cinco-usuarios.json) registraram p95 de 767 ms em 50 renderizações de dez alterações. Intervalo da confirmação da gravação até a versão aparecer na interface, com Chrome no Windows sem limitação artificial de rede.
- Login, sessão, logout em duas abas, troca de conta, cache, queda de rede, recarga offline, reconexão e instalabilidade em perfil persistente passaram. A instalação física permanece pendente.
- As exportações com família e sem vínculo passaram. O primeiro roteiro sem vínculo usou uma conta já associada e foi repetido com uma conta descartável livre. Criação, convite inválido e válido, promoção, rebaixamento, remoção e revogação de acesso passaram.
- O fluxo de privacidade passou com reautenticação, erro de senha, impedimento offline, exclusão e isolamento da nova sessão após resposta atrasada. As disputas simultâneas por convite, quinta vaga, último administrador, compra e conclusão de lembrete passaram, assim como a limitação de tentativas e o isolamento da API financeira.
- Inspeção do catálogo confirmou RLS, quatro operações cobertas por políticas e ausência de escrita direta concedida a authenticated nas dez tabelas públicas. A publicação Realtime não replica DELETE. A inspeção não equivale a testar todas as combinações de usuários e eventos.

## Correções e regressão

O deploy 6b1fe7f03b48277a844a0892 incluiu f8ba2d7 e 7d9ee3d. Os 16 toques emulados nas quatro rotas funcionaram com selo real a 320, 375, 390 e 768 px. O teste de atualização revelou o bloqueio QA-07 nessa transição.

O deploy 6b205114d056f73e8fe5bbc9 incluiu efc7a1a e 2b624c2. No Chrome aberto durante a publicação, a troca de index-BoBdwESs.js para index-yb-e3we2.js preservou o formulário preenchido, bloqueou a segunda aba e recarregou a tela de login após fechá-la. A adaptação de pwa.spec.ts aguardou a publicação pelo HTML de produção antes de chamar registration.update(). O fluxo HTTP de exclusão reautenticada e repetição idempotente passou com contas novas e limpeza restrita ao lote descartável.

Em [30 trocas de filtro de agenda por navegador](tempos14.json), o p95 do clique ao segundo quadro de animação foi de 27,9 ms no Chrome e 27,6 ms no Edge em 390×844. Conferimos aria-pressed após cada troca. É uma aproximação em laboratório, sem medição de INP de usuários reais. Os quatro arquivos JS iniciais do HTML somaram 152,44 kB gzip no build. Tipagem, lint, build e 117 testes unitários passaram.

Na página https://nossaalcateia.netlify.app o deploy 6b2051a44955eaadc796e846 de 9629c49 reservou espaço para o selo. Em 320, 375, 390, 768 e 1440 px o fim do conteúdo ficou pelo menos 15 px acima dele após rolar até o final.
