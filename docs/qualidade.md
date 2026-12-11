# Qualidade, aceitação e contratos de agentes

Status: estratégia aprovada, implementação e testes de desenvolvimento em andamento. Resultados executados estão em docs/verificacoes/. A matriz abaixo é critério de aceite; não implica aprovação QA, CAOS ou piloto.

## Gates e política de verificação

1. G0: escopo confirmado, plano apresentado, arquitetura revisada e achados pré-código críticos resolvidos.
2. G1 por micro-etapa: revisão própria; TypeScript strict, ESLint, build e testes pertinentes passando; evidência e commit atômico.
3. G2: QA funcional na URL real com MCP chrome-devtools; todas as tasks corrigidas, retestadas e aprovadas. Falta de ambiente deixa cenário bloqueado, não aprovado.
4. G3: somente após G2, CAOS na mesma versão; achados passam ao QA para reprodução/triagem, desenvolvimento corrige, QA executa regressão.
5. G4: fila QA e CAOS encerrada, build final, PWA/HTTPS, privacidade/operação e evidências disponíveis. Não publicar com P0/P1; pedido do usuário também exige fechar todas as tasks QA antes do CAOS, inclusive P2/P3.

Exceção de execução em 11/12/2026: após ser informado de que o QA global continuava parcial, o usuário pediu explicitamente “Executa o Caos”. A rodada dirigida foi antecipada no build d243601, somente com fixtures sintéticas. Essa autorização altera a ordem desta rodada, não aprova G2/G3/G4 nem dispensa triagem QA, correções e regressão. MCP Chrome bloqueado por perfil em uso: fallback Chrome isolado/Playwright autorizado e identificado nas evidências.

Comandos planejados após bootstrap: `npm run typecheck`, `npm run lint`, `npm run build`, `npm test`, `npm run test:e2e`. SQL/RLS com CLI Supabase fixada ou conexão de teste disponível; descobrir comandos pela ajuda da versão instalada. Não registrar comando planejado em commands_run. CI executa os mesmos gates apropriados, sem chaves de produção.

Dados: somente contas e famílias sintéticas em backend real isolado. Criar famílias A/B, dois admins A, membros A e B e conta sem família; completar até cinco para testes de corrida. Não substituir respostas do backend por mocks no teste de isolamento/sincronização. Relógio controlado é permitido em testes puros de recorrência.

## Matriz de aceitação rastreável

| ID | Caso / critério verificável | Nível e responsável |
| --- | --- | --- |
| AC-01 | Cadastro, confirmação, login, recuperação e logout funcionam; erro de credencial não enumera contas; refresh mantém sessão correta. | integração + E2E QA |
| AC-02 | Criar família produz exatamente uma família, admin, lista principal e convite, inclusive retry após timeout. Diário e criador imutável identificam operação; mesma chave com payload diferente é rejeitada. Perdida a resposta, recuperar família/lista e mostrar geração de novo convite, revogando o anterior sem revelar hash/texto antigo. | integração SQL + QA |
| AC-03 | Convite válido entra como membro; inválido/expirado/revogado/usado negado. Cinco tentativas/15min persistem; sexta é bloqueada; testar paralelismo, término da janela e falha inesperada. Retry de entrada confirmada com resposta perdida recupera vínculo próprio; chave com payload diferente é negada; vínculo removido não é recriado. Erro de domínio não é confundido com sucesso HTTP; código não aparece em logs/analytics/referrer. | integração + QA |
| AC-04 | Duas entradas disputando quinta vaga deixam exatamente cinco membros; ninguém pertence a duas famílias ativas. | integração concorrente |
| AC-05 | Membro não promove a si mesmo; admin pode promover outro; dois rebaixamentos simultâneos não deixam zero admins. | SQL/RLS + QA |
| AC-06 | Famílias A/B não leem nem alteram dados uma da outra via UI, REST, RPC ou eventos; FK cruzada e troca de alcateia_id negadas. | integração RLS + QA segurança |
| AC-07 | Membro removido perde novas leituras/escritas imediatamente no banco; app visível limpa dados na revalidação, meta até 30s; aba retomada revalida antes de interagir. | integração + E2E |
| AC-08 | Listas têm uma principal; adicionar item por Enter uma vez mantém foco e esvazia input só após controle da operação; quantidade/categoria inválidas rejeitadas. | unit + QA |
| AC-09 | Dois clientes veem item marcado/autor e reordenação. Medir 50 operações com duas sessões e amostra adicional com cinco; p95 confirmação→render <1s em rede estável, ambiente registrado. | E2E real + desempenho QA |
| AC-10 | Dois usuários alteram mesma versão: um sucesso, outro conflito ou resultado idempotente documentado; nenhuma perda silenciosa. Tentar DML direto com JWT de membro não contorna CAS, autoria ou versão. | integração + E2E |
| AC-11 | Limpeza não remove item desmarcado/alterado depois da confirmação; Modo Compras tem progresso correto, foco estável e reduced motion. | integração + QA |
| AC-12 | Agenda agrupa atrasados/hoje/próximos/futuros sem duplicar; sem hora é dia inteiro; responsável sempre pertence à família. | unit + QA |
| AC-13 | Semanal/mensal respeitam âncora, 28/29/30/31, ano bissexto, virada de ano/fuso; concluir tarde não desloca série; encerrar preserva histórico. Corte não pode anteceder hoje; atrasados anteriores continuam concluíveis na versão antiga, inclusive após mudança de fuso; snapshots são preservados, intervalos não se sobrepõem e conclusão futura existente não reaparece pendente. | unit + integração |
| AC-14 | Dupla conclusão da ocorrência cria apenas um registro; desfazer restaura ocorrência; remoção do responsável vira Todos. | integração + QA |
| AC-15 | .ics é importável, tem UID estável, escape de texto e datas/fuso corretos; UI explica que alterações futuras não sincronizam automaticamente. | parser + importação manual |
| AC-16 | BRL aceita vírgula decimal, rejeita negativo/zero/precisão extra/overflow; 0,10 + 0,20 = 0,30; autor não pode ser falsificado. | unit + SQL + QA |
| AC-17 | Cards incluem todo mês, filtro só lista; saldo previsto exato; orçamento vazio/atingido/excedido tem estado correto. | unit + QA |
| AC-18 | Logout da conta A e entrada B, inclusive duas abas, não mostra dados A; cache persistente não contém respostas autenticadas nem tokens de API. | E2E + inspeção SW QA |
| AC-19 | Offline mostra aviso, mantém somente snapshot da sessão e bloqueia escrita; reload offline dá fallback sem vazamento; reconexão recupera dados e não duplica canais. | QA rede + integração |
| AC-20 | Manifest válido, instalação standalone e navegação profunda funcionam em HTTPS; atualização SW respeita formulário/mutação; cache assets funciona. | build + QA PWA |
| AC-21 | Exportação contém somente dados autorizados; exclusão de conta/família lida com último admin e falha parcial, não deixa acesso residual; purga/backup têm política real. | integração + QA |
| AC-22 | Todas as telas cobrem vazio/loading/erro/envio/offline/conflito, foco e teclado; sem overflow a 320, 375, 390, 768 e 1440px; zoom 200%. | QA chrome-devtools + axe |
| AC-23 | Alvos principais ≥44×44px, contraste AA, rótulos acessíveis; resultado anunciado sem excesso, cor não é único sinal. | inspeção + axe + QA manual |
| AC-24 | Bundle inicial JS meta ≤200KiB gzip; LCP ≤2,5s, CLS ≤0,1, latência local de interação p95 ≤200ms no perfil documentado; Lighthouse é diagnóstico, não prova de INP real. | build + Chrome trace QA |
| AC-25 | Todas as tabelas criadas têm RLS e quatro policies explícitas; grants mínimos; funções privilegiadas com search_path/EXECUTE corretos; nenhuma secret key no bundle. | inspeção SQL + integração |
| AC-26 | Tombstones chegam somente à família, assinatura hostil DELETE não recebe eventos físicos; purga não divulga IDs de outra família. | integração Realtime QA |

Prazos e desempenho são metas de aceite, não resultados atuais. Compatibilidade planejada: Chrome Android, Edge/Chrome desktop, Safari iOS/macOS atuais; registrar versões efetivamente usadas. Emulação Chrome não comprova Safari, instalação iOS, multitoque físico, VoiceOver ou teclado móvel real. Itens sem dispositivo ficam pendentes de validação manual antes de afirmar suporte.

## Contrato QA

owner_role: qa
entry_criteria: G1 concluído, URL alcançável, hash da versão, escopo, matriz acima, dados sintéticos e credenciais de teste entregues por canal não versionado.
steps: inspecionar via MCP chrome-devtools; validar navegação e casos; registrar evidência; classificar; retestar cada correção; regressão dos fluxos afetados.
output_artifacts: docs/qa/tasks.md e relatórios reais na pasta docs/qa; imagens/dados somente sanitizados.
handoff_to: desenvolvimento se falha; CAOS somente após G2.
stop_conditions: ambiente inacessível, dados reais indevidos, falha de isolamento, evidência insuficiente.
max_review_loops: 3 por task; após três, agente principal replaneja a causa e registra bloqueio, sem aprovação artificial.

Formato de cada falha: ID; prioridade/severidade; título; versão/URL; dispositivo/navegador/viewport/rede; pré-condições; passos exatos; esperado; obtido; impacto; evidência; owner; status; fix commit; reteste e regressão. QA mantém ordenação e histórico.

Severidade: P0 vazamento/corrupção/generalizada indisponibilidade; P1 fluxo principal bloqueado ou dado incorreto; P2 fluxo secundário/usabilidade relevante; P3 visual/copy sem bloqueio. Todos exigem fechamento antes de CAOS conforme instrução do usuário.

## Contrato CAOS

owner_role: caos
entry_criteria: QA declarou G2 aprovado por escrito, zero tasks abertas, URL/hash recebidos e backend sintético isolado.
steps: usar MCP chrome-devtools para 50 cliques rápidos de envio, 100 marcações alternadas, 30 navegações/voltas, offline durante mutação, refresh/retorno à aba, resize/rotação, campos longos/colagem, toques nas bordas e scroll rápido. Contagens são propostas de teste, não carga ilimitada no serviço.
oracle: estado final corresponde aos comandos aceitos; sem registro duplicado, perda silenciosa, foco preso, crash ou crescimento contínuo de canais/listeners; botões destrutivos continuam exigindo confirmação.
output_artifacts: sequência exata, esperado/obtido, impacto UI/dados, severidade e evidência para QA.
handoff_to: qa (reproduzir/triagem) → desenvolvimento → qa (regressão final).
stop_conditions: corrupção/vazamento; carga afeta serviço fora do teste; método não suporta gesto físico pedido.
max_review_loops: 3; escalonar ao principal para mudar desenho/teste, sem suprimir falha.

Multitoque físico/pinça/teclado móvel precisam de suporte real da ferramenta/dispositivo. Não apresentar cliques DOM como prova de teste com dedos. Anotar cobertura automatizada e cobertura manual separadas.

## Versionamento, rollback e operação

Commit por micro-etapa aprovada: `feat(escopo): implementar ...`, `fix(escopo): corrigir ...`, `docs(escopo): documentar ...`, `test(escopo): validar ...`, `chore(base): configurar ...`. Exceção única já realizada: `Hello World`.

Reverter frontend por commit/release anterior compatível; migrações com estratégia expandir/migrar/contrair, sem DROP destrutivo automático em dados reais. Falha no banco: interromper rollout, forward-fix testado ou restore ensaiado. Atualizar docs, tasks e decisões após mudança. CI e local devem usar o mesmo lockfile.
