-- Recuperação de fixtures do projeto dedicado após interrupção da suíte. Não usar em produção.
begin;
do $$
declare vinculo record; lista record; lembrete record; transacao record; orcamento record;
begin
 for vinculo in select m.* from public.membros_alcateia m join auth.users u on u.id=m.usuario_id
 where m.alcateia_id='94000000-0000-4000-8000-000000000001' and m.removido_at is null
 and u.raw_app_meta_data->>'fixture'='alcateia-ui-qa' and u.email in ('alcateia.qa.2@example.test','alcateia.qa.4@example.test','alcateia.qa.5@example.test','alcateia.qa.6@example.test','alcateia.qa.7@example.test') loop
  perform set_config('request.jwt.claim.sub',vinculo.usuario_id::text,true);
  perform public.remover_membro(vinculo.alcateia_id,vinculo.id,vinculo.version);
 end loop;
 perform set_config('request.jwt.claim.sub',(select id::text from auth.users where email='alcateia.qa.1@example.test' and raw_app_meta_data->>'fixture'='alcateia-ui-qa'),true);
 for lista in select * from public.listas_compras where alcateia_id='94000000-0000-4000-8000-000000000001' and deleted_at is null and (nome like 'Modo QA %' or nome like 'Cinco QA %' or nome like 'Feira QA %') loop
  perform public.excluir_lista(lista.alcateia_id,lista.id,(select version from public.listas_compras where id=lista.id));
 end loop;
 for lembrete in select l.* from public.lembretes l join public.membros_alcateia m on m.id=l.criado_por join auth.users u on u.id=m.usuario_id
 where l.alcateia_id='94000000-0000-4000-8000-000000000001' and l.deleted_at is null
 and u.email='alcateia.qa.1@example.test' and u.raw_app_meta_data->>'fixture'='alcateia-ui-qa'
 and exists(select 1 from public.versoes_lembrete v where v.lembrete_id=l.id and v.titulo like 'Agenda QA %') loop
  perform public.excluir_lembrete(lembrete.alcateia_id,lembrete.id,lembrete.version);
 end loop;
 for transacao in select t.* from public.transacoes t join public.membros_alcateia m on m.id=t.autor_id join auth.users u on u.id=m.usuario_id
 where t.alcateia_id='94000000-0000-4000-8000-000000000001' and t.deleted_at is null and t.descricao like 'Finanças QA %'
 and u.raw_app_meta_data->>'fixture'='alcateia-ui-qa' loop
  perform public.excluir_transacao(transacao.alcateia_id,transacao.id,transacao.version);
 end loop;
 for orcamento in select * from public.orcamentos_mensais where alcateia_id='94000000-0000-4000-8000-000000000001' and mes='2499-12-01' and limite_centavos is not null loop
  perform public.definir_orcamento(orcamento.alcateia_id,orcamento.mes,orcamento.version);
 end loop;
end $$;
delete from private.tentativas_convite t using auth.users u where t.usuario_id=u.id and u.raw_app_meta_data->>'fixture'='alcateia-ui-qa' and u.email in ('alcateia.qa.2@example.test','alcateia.qa.3@example.test','alcateia.qa.4@example.test','alcateia.qa.5@example.test','alcateia.qa.6@example.test','alcateia.qa.7@example.test');
commit;
