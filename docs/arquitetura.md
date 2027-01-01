# Arquitetura e contratos do Alcateia

Status: desenho aprovado e implementação incremental em andamento. Migrações e evidências executadas estão em supabase/migrations/ e docs/verificacoes/; módulos futuros abaixo permanecem contratos planejados.

## Fronteiras modulares

```text
src/
  app/                 providers, rotas protegidas e composição
  shared/ui/           controles acessíveis e estados reutilizados
  shared/lib/          cliente Supabase singleton, erros, datas e query keys
  features/auth/       sessão, cadastro, confirmação, recuperação
  features/alcateia/   onboarding, membros, convites e configuração
  features/compras/    domain, repositories, hooks, components, pages
  features/agenda/     domain, repositories, hooks, components, pages
  features/financas/   domain, repositories, hooks, components, pages
  features/privacidade/ exportação e exclusão
  pwa/                 service worker e estado de conectividade
supabase/migrations/   migrações versionadas geradas pela CLI
supabase/tests/        invariantes e isolamento RLS
tests/e2e/             fluxos com backend real de teste
```

UI chama hooks; hooks coordenam Query e serviços; repositórios encapsulam Supabase. Regras puras não importam React/Supabase. Tipos do banco gerados após migrações; contratos explícitos para payloads e erros (`validacao`, `nao_autenticado`, `sem_permissao`, `conflito`, `rede`, `inesperado`). Erros técnicos não expõem SQL, códigos de convite, tokens ou dados de outros membros.

Rotas propostas: `/entrar`, `/cadastro`, `/recuperar`, `/redefinir-senha`, `/convite`, `/comecar`, `/compras`, `/agenda`, `/financas`, `/alcateia`, `/privacidade`. Sem páginas decorativas de marketing no fluxo do app.

## Modelo de dados

Campos comuns de negócio: `id uuid`, `alcateia_id uuid NOT NULL`, `created_at timestamptz`, `updated_at timestamptz`, `version integer > 0`. Tabelas editáveis e removíveis pelo app usam `deleted_at timestamptz NULL`. Autoria é definida no servidor, não aceita cegamente do payload.

| Entidade | Campos específicos | Chaves e invariantes |
| --- | --- | --- |
| `perfis` | `usuario_id`, `apelido` | PK = Auth UID; leitura/edição do próprio perfil. E-mail fica no Auth. |
| `alcateias` | `nome`, `fuso`, `status`, `criador_id` | PK id; criador imutável definido por auth.uid(); status ativa/exclusao_pendente; limite constante 5; criação transacional com admin. |
| `membros_alcateia` | `usuario_id`, `apelido`, `papel`, `removido_at` | PK id; única associação ativa por usuário; apelido familiar é cópia editável pelo próprio membro. Consulta de papel sempre no banco. |
| `convites` (private) | `codigo_hash`, `expira_em`, `consumido_em`, `revogado_em`, `criado_por` | Hash único; código só retornado na geração, não guardado em claro. Sem publicação Realtime. |
| `tentativas_convite` (private) | `usuario_id`, janela e contador | Limite por usuário autenticado; proteção adicional IP no gateway antes de piloto. RLS nega acesso direto. Retenção curta. |
| `listas_compras` | `nome`, `nome_normalizado`, `principal` | UNIQUE parcial nome ativo/família; UNIQUE parcial uma principal por família; impedir excluir última lista sem substituta. |
| `itens_compra` | `lista_id`, `nome`, `quantidade`, `categoria`, `comprado`, `marcado_por`, `marcado_em` | FK `(lista_id,alcateia_id)`; categoria enumerada; quantidade positiva quando presente. UUID criado antes da mutação dá idempotência. |
| `lembretes` | identidade da série, `encerra_em` | UUID estável; excluir/encerrar não reescreve histórico. |
| `versoes_lembrete` | `lembrete_id`, `titulo`, `data_ancora`, `hora`, `fuso`, `responsavel_id`, `recorrencia`, `vigencia_inicio`, `vigencia_fim`, `substituida_em` | FK composta; responsável NULL = Todos. Intervalos de vigência [início,fim) não sobrepostos entre versões não substituídas, assegurados por exclusion constraint. |
| `conclusoes_lembrete` | `lembrete_id`, `data_ocorrencia`, `versao_lembrete_id`, `snapshot`, `concluido_por`, `concluido_em` | UNIQUE `(lembrete_id,data_ocorrencia)`; snapshot mínimo do título/horário/responsável para preservar histórico. |
| `transacoes` | `tipo`, `valor_centavos`, `descricao`, `categoria`, `data`, `status`, `autor_id` | Valor inteiro entre 1 e 99999999999 centavos; categoria/tipo/status enumerados; UUID idempotente. |
| `orcamentos_mensais` | `mes` (primeiro dia), `limite_centavos` | UNIQUE `(alcateia_id,mes)`; limite positivo; admin altera. |
| `pedidos_exclusao` (private) | `usuario_id`, `chave`, `alcateia_id` opcional, `tipo`, `status`, `created_at`, `concluido_em` | Diário idempotente; sem conteúdo doméstico. |
| `operacoes_onboarding` (private) | `usuario_id`, `operacao`, `chave uuid`, `payload_hash`, `alcateia_id`, `vinculo_id`, `created_at` | UNIQUE `(usuario_id,operacao,chave)`; gravação atômica junto ao efeito; resultado mínimo sem segredo. Retenção durante a existência da conta para recuperação segura. |

Índices começando por `alcateia_id` para listas, agenda, finanças e membros ativos; índices data/mes e lista_id conforme filtros. FKs compostas onde houver relação entre registros familiares. Nenhum `alcateia_id` pode ser transferido por UPDATE; autoria imutável. Lista principal e contagem de admins precisam de transação/lock, não só validação da UI.

Finanças: cada valor limitado cabe em number inteiro seguro para o contrato JSON/PostgREST. Cálculos agregados e formatação usam BigInt no domínio, evitando perda de centavos em somas grandes; BigInt não é enviado como JSON nem persistido no cache remoto. Resumo sempre recebe o mês completo; filtro de status só participa do agrupamento visual. Percentuais são arredondados a uma casa decimal com aritmética inteira.

Orçamento removido mantém a linha e a versão, com limite null (sem orçamento), permitindo CAS também na reativação. RPC recebe versão 0 quando ainda não existe linha; retry com mesmo limite desejado e versão imediatamente seguinte retorna o resultado existente. Duas gravações de limites diferentes baseadas na mesma versão não sobrescrevem uma à outra. Valores de RPC usam numeric para rejeitar centavos fracionários antes de converter para bigint; autoria de transações é definida no servidor e não muda na edição.

IDs de autores/marcadores removidos preservam referência ao vínculo inativo enquanto a conta existir; UI mostra “Ex-membro”. Exclusão de conta remove identificação e desvincula autoria, mantendo apenas registros compartilhados necessários conforme política informada. Responsável de lembrete removido passa a Todos na mesma transação. Não tratar remoção da família como exclusão da conta Auth.

## Matriz de acesso e RLS

`M` = vínculo ativo na mesma família e família ativa; `A` = M com papel admin; `U` = próprio usuário autenticado. Em tabelas privadas não expostas, manter RLS como defesa adicional.

| Tabela | SELECT | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- | --- |
| perfis | U | U com UID próprio | U, só apelido | Negado direto; fluxo de exclusão |
| alcateias | M | Negado direto; RPC criar | A, campos permitidos por RPC | Negado direto; exclusão coordenada A |
| membros_alcateia | M | Negado direto; RPC criar/entrar | Negado direto; RPC própria/admin | Negado direto; RPC remover/sair |
| listas_compras | M | M via operação validada | M, CAS e família imutável | Negado direto; exclusão lógica |
| itens_compra | M | M, lista da família | M, CAS e família imutável | Negado direto; exclusão lógica |
| lembretes | M | M, responsável da família | M, CAS | Negado direto; exclusão lógica |
| versoes_lembrete | M | M via RPC de série | Negado direto; RPC de vigência | Negado direto |
| conclusoes_lembrete | M | M e ocorrência válida | M, comando de desfazer | Negado direto; exclusão lógica |
| transacoes | M | M, autor U | M, CAS e autor imutável | Negado direto; exclusão lógica |
| orcamentos_mensais | M | A | A, CAS | Negado direto; operação admin |
| convites/tentativas_convite/pedidos_exclusao/operacoes_onboarding | Negado direto | Negado direto | Negado direto | Negado direto |

A matriz descreve autorização de negócio, não permissão de DML direto. Contrato obrigatório: clientes recebem somente SELECT nas tabelas de domínio; INSERT/UPDATE/DELETE são revogados e suas policies diretas usam `false`. Escritas passam exclusivamente por RPCs específicas que aplicam M/A/U, valores permitidos, autoria e CAS no servidor. Não existe RPC genérica que aceite tabela, SQL ou campos arbitrários. Para perfis, aplicar o mesmo contrato de escrita por RPC. As policies SELECT usam M/U conforme a matriz; toda tabela tem as quatro policies explícitas. Se uma escrita direta for introduzida futuramente, ela exige revisão de grants, triggers, USING/WITH CHECK e testes de bypass, antes de liberação.

Negação não pode coexistir com policy permissiva ampla que a neutralize. Não usar `user_metadata` para autorização. Não adicionar policies indiscriminadamente às tabelas gerenciadas internas do Supabase; o compromisso cobre todas as tabelas criadas pela aplicação.

Helpers privados evitam recursão ao verificar associação. Funções `SECURITY DEFINER` somente onde necessário: `search_path` fixo/vazio, nomes qualificados, `auth.uid()` obrigatório, direitos mínimos, EXECUTE revogado de PUBLIC/anon e concedido apenas ao papel previsto. Wrappers expostos são endpoints revisados, não um bypass genérico. RLS não substitui autorização dentro de função privilegiada.

## Operações transacionais

- `criar_alcateia`: confirma usuário, valida ausência de vínculo, cria família/admin/lista principal/convite em uma transação. O id da família é UUID criado antes do envio; combinação autor/id identifica retry. Retry autenticado com o mesmo id recupera família/lista sem duplicar. Como o convite só existe em hash, retorno perdido não permite recuperar o texto: resposta informa `convite_precisa_regenerar`, e o admin gera novo convite revogando o anterior. Nada de armazenar código em claro para facilitar retry. Reuso de id por outro usuário é negado.
- `entrar_com_convite`: rate limit, hash, bloqueio da família e convite, validade, usuário não associado, contagem menor que cinco, inserção como membro e consumo. Tentativas inválidas incrementam contador numa transação que RETORNA erro de domínio, sem RAISE/rollback; resposta RPC discriminada indica sucesso/erro e não depende do HTTP 200 para sucesso de negócio. Erro não revela se código pertence a família existente. Testar concorrência do contador e tentativa repetida em transações separadas.
- Idempotência de onboarding: cada cliente gera chave UUID estável antes de enviar e reutiliza após timeout. `operacoes_onboarding` guarda hash do payload normalizado (sem código em claro), usuário, operação e IDs resultantes na mesma transação. Mesma chave/payload retorna vínculo próprio ainda ativo; mesma chave/payload diferente retorna `chave_reutilizada` sem efeito. No retry de entrada bem-sucedida, verificar o resultado próprio antes de rejeitar convite já consumido. Vínculo removido ou família excluída nunca é restaurado por retry. A criação também verifica o diário e criador_id; exclusão da conta elimina seu diário.
- Limiter de convite: até 5 tentativas novas por usuário confirmado em janela fixa de 15 minutos, ancorada na primeira tentativa; sexta retorna `limite_de_tentativas` e `tentar_novamente_em`, sem verificar o código. Incremento/renovação usa UPSERT e lock atômico; cinco chamadas paralelas não multiplicam a quota. Retry de operação já concluída não consome nova tentativa. Rejeições esperadas retornam resultado tipado e commitam o contador. Falha SQL inesperada pode reverter a transação inteira: retorna indisponibilidade, não informa validade do código, e cliente limita retries. Antes do piloto, Auth deve limitar criação abusiva de contas e gateway aplica limite adicional por IP; limite por usuário da RPC permanece obrigatório mesmo se o gateway for contornado.
- `alterar_papel`/`remover_membro`/`sair_alcateia`: bloqueiam linha familiar, revalidam admin e alvo; impedem zero administradores e autoelevação; removem responsável de lembretes quando necessário.
- `atualizar_registro`: entrada inclui `version_esperada`; UPDATE com versão +1 feito no servidor. Zero linhas → conflito ou falta de acesso, sem expor dados de outra família. Não implementar endpoint SQL genérico: funções restritas por domínio quando necessário.
- `editar_serie`: bloquear série e validar version_esperada; encerrar vigência anterior na data de corte e inserir nova versão, sem alterar a versão histórica. Conclusões referenciam série+data, portanto uma ocorrência já concluída não reaparece como pendente após editar o futuro. Datas concluídas preservam snapshot. Desfazer apaga logicamente a conclusão e reavalia a ocorrência na versão vigente naquela data; caso a alteração já a tenha removido do calendário, informar indisponibilidade em vez de criar ocorrência fantasma.
- Corte de série: edição passa a valer a partir de uma data escolhida igual ou posterior ao dia atual no fuso da família. Ocorrências anteriores, inclusive pendentes/atrasadas, permanecem calculadas pela versão histórica e podem ser concluídas depois. Encerramento impede novas ocorrências após a data final, sem limpar atrasadas. Mudança de fuso/horário vale só na nova vigência. Exportação .ics do MVP exporta a ocorrência selecionada (inclusive snapshot histórico), com UID estável série+data; não exporta RRULE que ignore vigências.
- Se já houver versões futuras a partir do novo corte, marcar essas versões como substituídas e encerrar a versão que atravessa o corte, antes de inserir a nova vigência. A operação redefine o planejamento dali em diante sem excluir snapshots/conclusões. Datas civis do cliente têm ano de quatro dígitos, de 1900 a 9999. A geração recebe janela explícita; a interface deve informar o horizonte e permitir ampliar a visualização, sem ocultar atrasados ou eventos únicos futuros.
- `limpar_comprados`: recebe itens/versões observados; marca exclusão somente se ainda comprados e sem alteração concorrente. Responde quantos foram removidos e quantos mudaram; confirmação UI e opção de desfazer antes de purga.
- Exclusão familiar via Edge: reautenticação e confirmação textual, bloqueia família e remove domínio/convites/vínculos em uma transação. Nenhum token cliente obtém service_role. Exclusão de família não apaga contas individuais.

## Realtime e concorrência

Um singleton Supabase, compartilhando conexão. Hook por escopo ativo, registrado só com sessão/vínculo válido. Toda inscrição Postgres Changes contém filtro de servidor `alcateia_id=eq.<id>` (na própria alcateias, filtro `id=eq.<id>`). Usar canais para INSERT/UPDATE; cleanup obrigatório `removeChannel`. Evitar assinatura duplicada em StrictMode.

Canal configurado com postgres_changes_options.wait=true: SUBSCRIBED só é tratado como pronto após confirmação da assinatura do banco. A simples conexão WebSocket não basta. Ao receber essa confirmação, revalidar o snapshot para cobrir mudanças anteriores ao início da assinatura; cancelar leituras iniciais obsoletas antes da nova busca.

Migrações adicionam explicitamente tabelas de domínio à publicação `supabase_realtime`. Projeto dedicado: configurar a publicação para INSERT/UPDATE, sem DELETE físico. Isso evita que um cliente hostil assine exclusões de outras famílias, pois a documentação informa que RLS não se aplica a DELETE. Caso o projeto não seja dedicado, essa configuração precisa ser reavaliada para não afetar outros apps. Nenhuma mudança remota está autorizada em projetos existentes não escolhidos.

Exclusão de negócio usa `deleted_at` por UPDATE. SELECT RLS autoriza membros a ler tombstones da própria família, para o evento ser entregue; consultas da UI filtram os registros excluídos. Purga remove conteúdo sensível/tombstones depois, sem DELETE publicado. `REPLICA IDENTITY FULL` será explicitamente aplicado se um fluxo exigir `old`; o plano inicial depende de `new` + invalidação e não precisa do payload antigo. Não alegar que FULL restaura RLS de DELETE.

Query keys incluem UID e alcateia_id. Mutação otimista guarda snapshot por registro; rollback não apaga alteração posterior confirmada. Serializar comandos do mesmo registro e enviar estado desejado (comprado=true), nunca “toggle” cego. Conflito informa que outra pessoa alterou e oferece recarregar/reaplicar conscientemente.

Reconexão/`SUBSCRIBED`, `online` e `visibilitychange` revalidam vínculo e queries. Revalidar vínculo periodicamente enquanto visível (meta 30s) e antes de ações críticas; perda de vínculo cancela queries, fecha canais, limpa memória e volta ao onboarding. Segurança imediata de novas leituras/escritas vem do banco; conteúdo já visto não pode ser retirado do conhecimento do usuário. Não prometer revogação de uma tela offline já carregada.

Meta de latência: p95 <1s de confirmação no servidor até renderização no segundo cliente, com 2–5 sessões e rede estável. Se falhar, manter entrega bloqueada para a meta e medir gargalo; UI otimista não prova sincronização.

## PWA, cache e atualização

Implementado em T20 com injectManifest: precache CacheFirst de arquivos estáticos e offline.html; HTML de navegação NetworkFirst sem persistência, com fallback offline sem React/dados familiares. Worker só ativa versão pendente por solicitação e sem outras janelas do app; frontend bloqueia atualização com formulário aberto/preenchido ou mutação em curso. Navegador verifica nova versão ao retomar aba e a cada hora. Limpeza de caches legados preserva apenas arquivos públicos conhecidos. Estado inicial de consulta sem rede mostra orientação em vez de carregamento indefinido.

Vite + `vite-plugin-pwa`/Workbox, manifest, ícones 192/512/maskable, standalone, português, HTTPS em produção. Assets versionados CacheFirst; HTML/app shell com fallback offline e atualização controlada. Preferir fonte de sistema para evitar download e rastreamento.

Chamadas GET de dados usam NetworkFirst conforme pedido, mas respostas autenticadas NÃO são gravadas nem recuperadas de Cache Storage: plugins de Workbox negam escrita/leitura para API privada. O fallback de dados é o cache React Query apenas em memória dentro da sessão atual. Auth/tokens/RPC de escrita são NetworkOnly e nunca entram em cache. Não colocar Authorization em nome/chave de cache. Sem persistQueryClient/IndexedDB para dados familiares no MVP.

No logout/perda de acesso: cancelar requisições, remover canais, limpar Query e artefatos de sessão, notificar outras abas. Limpar caches antigos que eventualmente contenham dados privados. Service worker novo só é ativado após informar o usuário e não interromper formulário sujo ou mutação em andamento. Sem retries de escrita não idempotente em segundo plano.

## UX e estados

Finanças implementadas: consulta mensal paginada, resumo de todos os status, agrupamento por categoria, filtro somente na lista, formulário com versão capturada e alerta de alteração remota. Orçamento usa a versão da abertura do diálogo; retirada mantém linha/version no banco. Dados financeiros permanecem no cache Query em memória por UID/família/mês. Autor de vínculo inativo é exibido como Ex-membro.

Agenda implementada: Pendentes, Histórico e Lembretes separam execução diária da gestão de séries. Recorrências aparecem em janela inicial de 12 meses, expansível; atrasados desde a âncora e eventos únicos futuros não são descartados pelo horizonte. Cada grupo renderiza 20 registros por vez com expansão explícita. Aviso no topo da aplicação conta pendências do dia no fuso de cada vigência, reavaliado a cada minuto e na volta à aba. Conclusões guardam título original; desfazer só aparece quando a ocorrência ainda existe no planejamento. Edição exige corte a partir de hoje; exclusão remove pendências e mantém conclusões no histórico.

Navegação inferior: Compras, Agenda, Finanças, Alcateia; desktop reaproveita organização com navegação lateral. Ações frequentes acessíveis ao polegar; alvos de 44×44 CSS px como meta. Lista de compras como entrada após onboarding. Fundo neutro, superfície clara, texto escuro, verde como ação, vermelho exclusivo de erro/destruição, cores semânticas e espaçamentos constantes. Sem depender apenas de cor.

Toda tela tem loading, vazio inicial, vazio de filtro, erro/retry, sem permissão, offline, foco visível, envio, sucesso e conflito. Inputs com label, inputmode apropriado, mensagens junto ao campo e live region para resultado. Animação de risco respeita prefers-reduced-motion; reordenação não perde foco nem aciona item vizinho. Diálogos retêm/devolvem foco e suportam Escape. Não esconder ação indispensável em gesto.

## Privacidade e operação

Minimizar dados: apelido/e-mail/associação e conteúdo inserido; sem analytics publicitário ou localização. Dados financeiros e títulos de eventos exigem cuidado de privacidade mesmo sem anexos. Aviso informa compartilhamento familiar e orienta não inserir dados médicos detalhados em títulos. Não assumir que consentimento genérico resolve todos os tratamentos.

Antes do piloto: identificar controlador e canal de contato, mapear finalidade/base legal por operação, operadores, região e transferências, retenção e atendimento a acesso/correção/exclusão. Proposta técnica de retenção: purgar exclusões lógicas em até 30 dias; pedidos/logs de segurança sem conteúdo por até 30 dias; documentar retenção real de backups do plano contratado antes de prometer prazo. Verificar bases e exceções aplicáveis; não declarar certificação LGPD por usar Supabase.

Exportar dados próprios e compartilhados autorizados, sem tokens/convites/e-mails privados de outros. Exclusão pessoal exige reautenticação; último admin transfere administração ou exclui família. Rotina de exclusão controla falhas parciais de banco/Auth, registra somente status e pode retomar sem duplicar. Backup/restauração ensaiados com dados sintéticos antes do piloto. Segredos somente em ambiente servidor; frontend usa URL e publishable key. CI sem segredos de produção em PRs não confiáveis.

Referências técnicas e legais: [fontes verificadas](referencias.md).

Exportação implementada (T21A): RPC STABLE invoker monta snapshot autorizado sem limite REST de 1000 linhas; exclui segredos, hashes internos e identidade Auth de outros membros. Cliente adiciona apenas seu próprio e-mail verificado e cancela a operação na troca de sessão. Download JSON também disponível sem família.

Exclusão implementada (T21B): Edge autentica JWT, usuário e sessão; revalida senha com quota de tentativas. Trigger BEFORE DELETE de Auth torna limpeza/autoria e identidade atômicas; último admin bloqueado. Família é removida em transação sem apagar contas. RPCs de coordenação só service_role. Purga horária e retenção do histórico detalhadas em docs/exclusao.md.

Interface de privacidade implementada (T21C): rota pública /privacidade, controles autenticados, confirmação textual/senha e idempotência por diálogo. Respostas tardias verificam a identidade corrente antes de limpar sessão/cache. Informações legais ausentes permanecem explícitas e bloqueiam piloto.

## Confirmação e recuperação por convite

O link /convite#codigo=… usa um fragmento removido do histórico ao abrir o app. O navegador mantém o código em sessionStorage e, ao cadastrar, em localStorage vinculado ao ID retornado pelo Auth para a volta por outra aba. A leitura descarta entradas vencidas após 24 horas. A entrada, o cancelamento da troca e a saída da conta limpam a cópia local. O código fica acessível a scripts da origem nesse período. Em outro navegador ou sem armazenamento, reabra o link original. O endereço de retorno de cadastro e reenvio usa /convite ou /entrar sem o código da família.

A RPC validar_convite consulta o hash sem consumir a vaga. A validação e a entrada compartilham cinco tentativas por usuário a cada 15 minutos. O cliente só recebe disponibilidade ou erro genérico.

A operação troca de excluir-dados reautentica e chama trocar_casa_individual com credencial de servidor. A transação exige sessão válida, nome exato, administrador único sem histórico de outros membros e ausência de registros domésticos além da lista padrão intacta. A exclusão e o ingresso são atômicos. Uma falha de ingresso desfaz a exclusão. A chave do pedido evita repetição. A troca não usa o caminho de exclusão da conta.

Publicar primeiro as migrações validar_convite e trocar_casa_individual, depois a função excluir-dados e por último o PWA. Validar os retornos permitidos no Auth e testar com contas sintéticas. A prévia com respostas interceptadas não comprova entrega de e-mail ou implantação remota.
