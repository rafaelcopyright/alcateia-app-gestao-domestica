# Fila QA — Alcateia

owner_role: qa
status: revisao_pre_codigo_aprovada

Nenhum teste funcional executado: ainda não há aplicação/URL. Os achados abaixo são lacunas de desenho identificadas por inspeção documental, não defeitos reproduzidos em código. Não liberam CAOS.

O QA mantém esta lista por severidade, seguindo [contrato de qualidade](../qualidade.md). Achados da revisão pré-código serão separados de defeitos observados em execução.

## Tasks

| ID | Severidade | Título | Estado | Responsável pela correção |
| --- | --- | --- | --- | --- |
| PRE-01 | P1 | Definir enforcement do CAS no banco sem caminho de UPDATE direto | resolvido_documental | principal |
| PRE-02 | P1 | Garantir persistência do rate limit nas rejeições de convite | resolvido_documental | principal |
| PRE-03 | P1 | Representar revisões de recorrência sem alterar o histórico | resolvido_documental | principal |
| PRE-04 | P1 | Completar contrato de retry do onboarding e recuperação do convite | resolvido_documental | principal |

### PRE-01 — enforcement do CAS

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção dos documentos locais, sem aplicativo, navegador ou URL; base Git Hello World, documentos ainda em preparação
evidencia: docs/arquitetura.md, matriz de acesso linhas 60–65 e operação atualizar_registro linha 77; docs/qualidade.md AC-10
passos:
1. Ler a matriz que permite UPDATE ao membro com a observação CAS.
2. Ler a RPC de atualização que compara version_esperada.
3. Procurar um contrato que impeça UPDATE direto pela Data API sem essa comparação.
esperado: um mecanismo obrigatório no servidor, escolhido explicitamente, impede gravação que ignore ou falsifique a versão esperada.
obtido: o desenho permite UPDATE direto e descreve CAS na operação, mas não escolhe trigger de comparação obrigatória nem nega UPDATE direto para obrigar RPC. RLS de associação, por si só, não estabelece o protocolo de versão.
impacto: uma implementação fiel mas incompleta pode permitir sobrescrita por cliente antigo ou chamada REST direta.
correcao_sugerida: escolher RPCs de domínio como único caminho de escrita com policy/grant direto negado, ou especificar trigger/contrato verificável que torne CAS obrigatório em toda escrita. Definir exceções de manutenção exclusivamente servidor.
criterio_reteste: matriz, operações e testes concordam; incluir teste futuro de PATCH direto sem versão e com versão obsoleta, sem mutação aceita.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; arquitetura agora revoga DML direto, aplica policies false e exige RPCs específicas com CAS obrigatório; AC-10 inclui bypass por DML direto.
regressao: matriz e operação de atualização relidas; nenhuma aprovação de runtime, testes SQL/E2E continuam planejados.

### PRE-02 — persistência do rate limit

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção documental local; nenhum banco foi exercitado
evidencia: docs/arquitetura.md, tentativas_convite linha 38 e entrar_com_convite linha 75; docs/qualidade.md AC-03
passos:
1. Ler a gravação de contador por usuário e a RPC transacional de entrada.
2. Seguir o caso de convite inválido/expirado ou limite excedido.
3. Procurar a definição de retorno de rejeição e a fronteira de commit do contador.
esperado: tentativas rejeitadas contam de forma durável, incluindo chamadas diretas e concorrentes; janela/limite e resposta são definidos.
obtido: o plano não distingue retorno de negócio de exceção SQL, nem especifica limite/janela. Se contador e RAISE ocorrerem na mesma transação ou bloco revertido, o contador pode ser revertido.
impacto: proteção contra força bruta pode existir apenas nominalmente.
correcao_sugerida: persistir tentativa e retornar resultado tipado de rejeição sem abortar a transação, ou usar limiter durável fora da transação de ingresso. Definir limite/janela, lock atômico e política para falhas inesperadas; evitar manter contador em bloco que será revertido.
criterio_reteste: contrato define commit/retorno; AC-03 testa n rejeições consecutivas, n+1 bloqueada, concorrência e janela encerrada, inspecionando contador persistido.
fonte_tecnica: https://www.postgresql.org/docs/current/plpgsql-control-structures.html#PLPGSQL-ERROR-TRAPPING — alterações persistentes dentro de bloco revertido por exceção são desfeitas.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; contrato fixa cinco tentativas por janela de 15 minutos, sexta bloqueada, UPSERT/lock e erro esperado retornado sem rollback. AC-03 inclui concorrência, janela e falha inesperada.
regressao: contador, operação de entrada e critério AC-03 relidos; comportamento SQL real continua pendente de implementação/testes.

### PRE-03 — histórico de séries recorrentes

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção documental local; nenhuma execução de agenda
evidencia: FEATURE-PREPARATION.md linha 44; docs/arquitetura.md entidades lembretes/conclusoes_lembrete linhas 41–42; docs/qualidade.md AC-13
passos:
1. Imaginar série mensal ancorada no dia 31 com ocorrência concluída em janeiro e pendente em fevereiro.
2. Aplicar a regra de editar somente ocorrências futuras, mudando título e data a partir de março.
3. Comparar com o modelo de uma única linha mutável de lembrete e conclusões contendo apenas referência/data.
esperado: ocorrências passadas mantêm identidade, data, título e regra válidos; alterações futuras não criam sobreposição, apagam atraso nem invalidam conclusão.
obtido: o modelo não contém revisão com vigência, corte/encadeamento de série ou snapshot suficiente para cumprir a regra. Também não define o destino das ocorrências anteriores pendentes após edição.
impacto: histórico pode mudar retroativamente e conclusões podem deixar de corresponder à regra atual.
correcao_sugerida: escolher versão de série com vigência ou encerrar a série antiga e criar sucessora atomicamente, preservando ocorrências antigas. Definir corte, identidade de ocorrência e política de pendentes; alinhar exportação .ics.
criterio_reteste: entidades, fluxo e AC-13 descrevem caso de edição futura após conclusão, pendência antiga, mudança de dia/fuso e encerramento, sem mutação retroativa.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; versões têm vigência sem sobreposição, corte hoje/futuro, conclusões com identidade estável/snapshot e atrasados anteriores mantidos. Exportação por ocorrência evita RRULE incompatível com vigências. AC-13 e diagrama correspondem ao modelo.
regressao: entidades, operação editar_serie, corte, desfazer e AC-13 relidos; cálculos e exportação reais continuam pendentes de implementação/testes.

### PRE-04 — retry do onboarding

tipo: achado documental
severidade: P1
status: resolvido_documental
ambiente: inspeção documental local; nenhuma chamada Auth/RPC
evidencia: docs/arquitetura.md convites linha 37 e criar_alcateia/entrar_com_convite linhas 74–75; docs/qualidade.md AC-02 e AC-03
passos:
1. Considerar criar_alcateia concluída no banco, mas resposta perdida antes de chegar ao cliente.
2. Repetir mesmo identificador de operação e verificar onde esse identificador/resultado fica persistido.
3. Considerar que o código só foi retornado uma vez e só o hash é armazenado.
4. Repetir entrar_com_convite após sucesso com resposta perdida, quando usuário já está associado e convite consumido.
esperado: retry recupera associação/criação existente sem duplicação nem falso erro; código perdido tem recuperação explícita segura; repetir chave com payload diferente é rejeitado.
obtido: não há persistência/escopo do identificador de criação no modelo, regra de reexecução de entrada ou fluxo para código perdido. “Retornar resultado existente” não pode reproduzir em claro um código armazenado somente como hash.
impacto: criação/entrada pode ser confirmada no banco e exibida como falha ao usuário, com convite inicial inacessível ou duplicações em implementações alternativas.
correcao_sugerida: definir chave e persistência mínimas de idempotência por usuário/operação, payload fingerprint e resposta recuperável; retry de entrada já concluída retorna vínculo próprio. Para convite perdido, retornar família com indicação de gerar/revogar convite, sem reconstruir segredo nem criar novos convites em todo retry.
criterio_reteste: AC-02/03 cobrem perda da primeira resposta, retry mesmo/diferente payload, retorno de vínculo já aceito e recuperação do convite perdido.
fix_commit: correção documental ainda sem commit no momento da inspeção
reteste: aprovado documentalmente em 08/12/2026; operacoes_onboarding persiste chave por usuário/operação, fingerprint e IDs na mesma transação. Criador é imutável; payload divergente é negado; retry recupera vínculo próprio sem restaurar removido; convite perdido exige regeneração explícita com revogação anterior. AC-02/03 cobrem os casos.
regressao: matriz privada, diário, criação, entrada, limiter e critérios AC-02/03 relidos; teste de perda de resposta real continua pendente.

## Gate para CAOS

status: nao_liberado
motivo: zero achados documentais abertos, mas implementação, URL e aprovação funcional QA ainda inexistentes. Aprovação pré-código não equivale a G2.
