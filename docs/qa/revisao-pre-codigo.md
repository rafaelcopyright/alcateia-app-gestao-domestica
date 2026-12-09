# Revisão pré-código — QA Alcateia

data: 2026-12-08 (America/Sao_Paulo)
owner_role: qa
tipo: revisão documental independente
status: aprovado_documental
gate_pre_codigo: aprovado_desenho
gate_funcional_qa: nao_executado
gate_caos: nao_liberado

## Escopo e evidência

Ran: leitura de AGENTS.md, FEATURE-PREPARATION.md, TASK-PLAN.md, docs/arquitetura.md, docs/qualidade.md e docs/diagramas.md; busca dos contratos de CAS, convites, idempotência e recorrência. Foram consultadas as referências oficiais PostgreSQL sobre RLS e tratamento de exceções.

Manual: inspeção crítica dos fluxos e das invariantes descritas, sem execução do aplicativo. Os documentos ainda não representavam código ou migrações aplicadas. O único commit de aplicação identificado no contexto é a inicialização `Hello World`; nenhuma versão funcional foi fornecida.

Skipped: testes de UI, navegador, RLS real, SQL, Realtime, PWA, carga, compatibilidade, acessibilidade e CAOS. Motivo: aplicativo/URL/banco de teste ainda não disponíveis. MCP chrome-devtools será usado quando o principal entregar URL real e versão testável.

## Parecer inicial — antes das correções

O plano cobre os seis eixos exigidos, delimita o MVP confirmado e separa teste planejado de evidência executada. São adequadas as decisões de uma família por conta, proteção do último admin, assinatura filtrada com cleanup, exclusão lógica, segregação de Query por sessão e offline sem cache persistente de dados privados. Os diagramas são coerentes com as camadas propostas.

O gate pré-código ainda requer fechar quatro lacunas, detalhadas em [tasks.md](tasks.md):

| ID | Severidade | Contrato que precisa ser fechado |
| --- | --- | --- |
| PRE-01 | P1 | O banco precisa obrigar CAS mesmo diante de UPDATE direto. |
| PRE-02 | P1 | Rejeição de convite não pode reverter o contador de tentativas; limite/janela precisam ser concretos. |
| PRE-03 | P1 | Edição de recorrência futura precisa de representação que preserve histórico e pendências antigas. |
| PRE-04 | P1 | Retry de criação/entrada e perda do convite retornado uma vez precisam de resposta recuperável definida. |

## Reteste documental — ciclo 1

PRE-01 aprovado documentalmente: o principal explicitou DML direto revogado, policies de escrita false e RPCs específicas obrigatórias; AC-10 cobre tentativa de bypass.

PRE-02, PRE-03 e PRE-04 receberam correções parciais. Permanecem pendentes a parametrização do rate limit; corte futuro e destino de pendências antigas; autoria/chave persistida e payload divergente no retry de criação, além do retry de entrada já consumada. Esses pontos foram comunicados ao principal. Nenhum teste de runtime foi executado.

## Reteste documental — ciclo 2 e parecer final

Ran: nova leitura de docs/arquitetura.md, critérios AC-02/03/10/13 em docs/qualidade.md, diagrama de entidades e gate registrado em FEATURE-PREPARATION.md.

Manual: PRE-01 a PRE-04 estão resolvidos no desenho. DML direto foi proibido; o limiter tem janela/limite concretos e retorno sem rollback para rejeições esperadas; séries têm versões com vigência, identidade/snapshot e atrasados preservados; onboarding tem diário transacional, chave/fingerprint, criador imutável, recuperação de resposta perdida e proteção contra restaurar vínculo removido.

O QA aprova o desenho pré-código. O principal registrou que apresentou plano e diagramas no chat; a conclusão dessa apresentação é baseada no registro do responsável, não em observação de navegador pelo QA. As dependências externas de Supabase, SMTP, hospedagem, operação e dispositivos continuam bloqueando somente suas etapas correspondentes.

Não há aprovação funcional, evidência de execução das invariantes ou liberação de CAOS. Os casos SQL, REST, concorrência, recorrência, PWA e compatibilidade permanecem Planned até haver implementação e ambiente real. Cada achado mantém histórico, correção e reteste documental em tasks.md.

Esses achados são riscos do desenho, não alegações de vulnerabilidades exploradas. Não exigem protótipo ou código para serem corrigidos: basta fechar os contratos de dados, operações e aceitação nos documentos, seguido de nova inspeção QA.

## Critério de fechamento e handoff

1. Concluído: principal atualizou arquitetura, escopo, testes e diagrama.
2. Concluído: QA releu as alterações, registrou reteste e encerrou PRE-01 a PRE-04 documentalmente.
3. Registrado pelo principal: apresentação do plano/diagramas antes de código, conforme checkbox em FEATURE-PREPARATION.md.
4. Próximo passo do principal: sincronizar status G0/TASK-PLAN e versionar documentos; iniciar apenas micro-etapas com dependências satisfeitas. Dependências de ambiente continuam bloqueando suas etapas; aprovação documental não substitui provisão nem testes.

CAOS continua proibido até aprovação funcional QA e fechamento das tasks aplicáveis, conforme contrato do usuário.

## Fontes verificadas

- [PostgreSQL — Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): RLS restringe linhas/operações; o protocolo de versão precisa de enforcement próprio e permissões coerentes.
- [PostgreSQL — Trapping Errors](https://www.postgresql.org/docs/current/plpgsql-control-structures.html#PLPGSQL-ERROR-TRAPPING): mudanças persistentes dentro de bloco revertido por exceção são desfeitas; isso exige cuidado ao contabilizar tentativas rejeitadas.
