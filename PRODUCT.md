# Alcateia — objetivos e regras de negócio

O Alcateia ajuda casais e famílias a coordenar compras, compromissos e dinheiro da casa pelo celular. O objetivo é evitar compras duplicadas, lembrar quem ficou responsável por cada tarefa e mostrar quanto deve sobrar no mês.

O [aplicativo](https://nossaalcateia-app.netlify.app) é um PWA instalável. A experiência prioriza navegação simples, atualização rápida entre pessoas conectadas e privacidade entre famílias.

## Quem pode fazer o quê

| Papel | Permissões |
| --- | --- |
| Membro | Consultar e editar compras, agenda e finanças da sua casa. Exportar os dados a que tem acesso e sair da família. |
| Administrador | Todas as ações de membro. Também configura nome e fuso, gerencia convites, remove membros, concede ou retira a função de administrador e pode excluir a Alcateia. |

Cada conta tem uma única Alcateia ativa. Uma casa começa com uma pessoa e comporta até cinco, incluindo administradores. Quem cria a casa assume a administração. Para sair ou perder essa função, o último administrador precisa primeiro promover outra pessoa.

## Cadastro, entrada e troca

1. Cada pessoa usa e-mail e senha próprios. A tela **Confira seu e-mail** orienta sobre confirmação, spam e reenvio. O código recebido por e-mail confirma a conta. O código da família serve para entrar na casa.
2. O convite vale para uma entrada por até sete dias. A pessoa entra como membro após confirmação. O servidor confere validade, revogação, uso anterior e vagas.
3. Se o nome digitado parecer um convite, o servidor verifica o código antes de criar a casa. Um convite válido oferece a entrada. Se estiver indisponível, a pessoa pode corrigir o texto ou confirmar seu uso como nome.
4. **Entrar em outra alcateia** permite corrigir uma criação acidental. A troca exige convite, nome exato da casa e senha. Só uma casa individual vazia, sem histórico de outros membros, pode ser excluída nesse fluxo. Se a entrada falhar, a casa original permanece. Cancelar preserva a conta e a casa.
5. Em uma casa compartilhada, a pessoa deve confirmar a saída individual antes de usar outro convite. Os demais membros mantêm o acesso aos dados.

## Rotina da casa

| Área | Comportamento esperado |
| --- | --- |
| Compras | Manter várias listas e uma principal. Adicionar itens com quantidade opcional. No Modo Compras, acompanhar o progresso, ver quem marcou cada item e limpar os comprados. |
| Agenda | Organizar atrasados, hoje, próximos sete dias e eventos futuros. Atribuir responsável, repetir semanal ou mensalmente, concluir ocorrências e exportar para calendário em `.ics`. |
| Finanças | Registrar receitas e despesas em reais, com categoria e situação de pagamento. Mostrar saldo previsto, orçamento mensal e consumo do limite. |

A família compartilha os registros domésticos. Cada conta mantém seu próprio acesso. Sem conexão, o app orienta a reconectar para salvar alterações. A exclusão da conta e a exclusão da família são operações distintas, com [regras de privacidade próprias](docs/exclusao.md).

## Documentos relacionados

- [Especificação original](produto.md) e [escopo aprovado do MVP](FEATURE-PREPARATION.md)
- [Histórico de decisões](DECISIONS.md) e [próximas entregas](ROADMAP.md)
