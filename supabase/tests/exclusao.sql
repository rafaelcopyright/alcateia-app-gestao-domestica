begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
select ('d1000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'exclusao-'||n||'@example.test',now(),'{}'::jsonb from generate_series(1,3)n;
insert into auth.sessions(id,user_id) select ('d9000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,('d1000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,3)n;
set local role authenticated;
select set_config('request.jwt.claim.sub','d1000000-0000-4000-8000-000000000001',true);
select public.criar_alcateia('Exclusão A','Admin A','d2000000-0000-4000-8000-000000000001');
select set_config('teste.convite',(public.gerar_convite('d2000000-0000-4000-8000-000000000001')->'convite'->>'codigo'),true);
select set_config('request.jwt.claim.sub','d1000000-0000-4000-8000-000000000002',true);
select public.entrar_com_convite(current_setting('teste.convite'),'Autor a excluir',gen_random_uuid());
select set_config('teste.autor',(select id::text from public.membros_alcateia where usuario_id=auth.uid()),true);
select public.criar_transacao('d2000000-0000-4000-8000-000000000001','d3000000-0000-4000-8000-000000000001','despesa',123,'Compartilhado','outros','2026-12-09','pago');
select public.criar_lembrete('d2000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','Histórico','2026-12-09','unico',null,current_setting('teste.autor')::uuid);
select public.concluir_ocorrencia('d2000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','2026-12-09',1);
do $$ declare lista uuid; item public.itens_compra; begin
 select id into lista from public.listas_compras where alcateia_id='d2000000-0000-4000-8000-000000000001';
 item:=public.adicionar_item('d2000000-0000-4000-8000-000000000001',lista,'d5000000-0000-4000-8000-000000000001','Item compartilhado');
 perform public.marcar_item('d2000000-0000-4000-8000-000000000001',lista,item.id,true,1);
 begin perform public.consultar_exclusao(auth.uid(),gen_random_uuid(),'conta',null); raise exception 'FALHA grant cliente'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','d1000000-0000-4000-8000-000000000003',true);
select public.criar_alcateia('Exclusão B','Admin B','d2000000-0000-4000-8000-000000000002');
reset role;
do $$
declare usuario uuid:='d1000000-0000-4000-8000-000000000002'; sessao uuid:='d9000000-0000-4000-8000-000000000002'; chave uuid:='d6000000-0000-4000-8000-000000000001'; numero integer;
begin
 begin delete from auth.users where id='d1000000-0000-4000-8000-000000000001'; raise exception 'FALHA último admin'; exception when check_violation then if sqlerrm<>'ultimo_admin' then raise; end if; end;
 begin perform public.processar_exclusao(usuario,gen_random_uuid(),chave,'conta',null,'EXCLUIR MINHA CONTA'); raise exception 'FALHA sessão'; exception when invalid_authorization_specification then null; end;
 begin perform public.processar_exclusao(usuario,sessao,chave,'alcateia','d2000000-0000-4000-8000-000000000001','Exclusão A'); raise exception 'FALHA membro'; exception when insufficient_privilege then null; end;
 begin perform public.processar_exclusao(usuario,sessao,chave,'conta',null,'errado'); raise exception 'FALHA confirmação'; exception when invalid_parameter_value then null; end;
 for numero in 1..5 loop if not public.autorizar_tentativa_exclusao(usuario,sessao) then raise exception 'FALHA quota prematura'; end if; end loop;
 if public.autorizar_tentativa_exclusao(usuario,sessao) then raise exception 'FALHA quota'; end if;
 if public.processar_exclusao(usuario,sessao,chave,'conta',null,'EXCLUIR MINHA CONTA')<>'pendente' then raise exception 'FALHA preparar'; end if;
 begin
  delete from auth.users where id=usuario;
  raise exception 'forcar_rollback' using errcode='P0002';
 exception when no_data_found then null; end;
 if not exists(select 1 from auth.users where id=usuario) or not exists(select 1 from public.transacoes where id='d3000000-0000-4000-8000-000000000001' and autor_id=current_setting('teste.autor')::uuid) then raise exception 'FALHA rollback atômico'; end if;
 if public.consultar_exclusao(usuario,chave,'conta',null)<>'pendente' then raise exception 'FALHA status rollback'; end if;
 delete from auth.users where id=usuario;
 if exists(select 1 from auth.sessions where user_id=usuario) or exists(select 1 from public.perfis where usuario_id=usuario) or exists(select 1 from public.membros_alcateia where usuario_id=usuario or id=current_setting('teste.autor')::uuid) then raise exception 'FALHA limpeza identidade'; end if;
 if not exists(select 1 from public.transacoes where id='d3000000-0000-4000-8000-000000000001' and autor_id is null and version=2) then raise exception 'FALHA conteúdo/autoria'; end if;
 if exists(select 1 from public.versoes_lembrete where responsavel_id=current_setting('teste.autor')::uuid) or exists(select 1 from public.conclusoes_lembrete where concluido_por=current_setting('teste.autor')::uuid or snapshot->>'responsavel_id'=current_setting('teste.autor')) then raise exception 'FALHA responsável/snapshot'; end if;
 if not exists(select 1 from public.itens_compra where id='d5000000-0000-4000-8000-000000000001' and comprado and criado_por is null and comprado_por is null and version=3) then raise exception 'FALHA item'; end if;
 if public.consultar_exclusao(usuario,chave,'conta',null)<>'concluido' then raise exception 'FALHA conclusão'; end if;
 begin perform public.consultar_exclusao(usuario,chave,'alcateia',gen_random_uuid()); raise exception 'FALHA reuso'; exception when invalid_parameter_value then null; end;
end $$;
-- Purga preserva histórico concluído; elimina planejamento excluído e dados antigos.
update public.lembretes set deleted_at=now()-interval '31 days' where id='d4000000-0000-4000-8000-000000000001';
update public.transacoes set deleted_at=now()-interval '31 days' where id='d3000000-0000-4000-8000-000000000001';
update public.itens_compra set deleted_at=now()-interval '31 days' where id='d5000000-0000-4000-8000-000000000001';
select private.purgar_dados_excluidos();
do $$ begin
 if exists(select 1 from public.transacoes where id='d3000000-0000-4000-8000-000000000001') or exists(select 1 from public.itens_compra where id='d5000000-0000-4000-8000-000000000001') or exists(select 1 from public.versoes_lembrete where lembrete_id='d4000000-0000-4000-8000-000000000001') then raise exception 'FALHA purga'; end if;
 if not exists(select 1 from public.conclusoes_lembrete where lembrete_id='d4000000-0000-4000-8000-000000000001') then raise exception 'FALHA histórico'; end if;
end $$;
set local role service_role;
do $$
declare usuario uuid:='d1000000-0000-4000-8000-000000000001'; sessao uuid:='d9000000-0000-4000-8000-000000000001'; chave uuid:='d6000000-0000-4000-8000-000000000002'; familia uuid:='d2000000-0000-4000-8000-000000000001';
begin
 begin perform public.processar_exclusao(usuario,sessao,chave,'alcateia',familia,'errado'); raise exception 'FALHA nome'; exception when invalid_parameter_value then null; end;
 if public.processar_exclusao(usuario,sessao,chave,'alcateia',familia,'Exclusão A')<>'concluido' then raise exception 'FALHA família'; end if;
 if public.processar_exclusao(usuario,sessao,chave,'alcateia',familia,'Exclusão A')<>'concluido' then raise exception 'FALHA retry'; end if;
end $$;
reset role;
do $$ begin
 if exists(select 1 from public.alcateias where id='d2000000-0000-4000-8000-000000000001') or exists(select 1 from public.conclusoes_lembrete where alcateia_id='d2000000-0000-4000-8000-000000000001') then raise exception 'FALHA cascata'; end if;
 if not exists(select 1 from auth.users where id='d1000000-0000-4000-8000-000000000001') or not exists(select 1 from public.alcateias where id='d2000000-0000-4000-8000-000000000002') then raise exception 'FALHA isolamento/conta'; end if;
 if (select count(*) from pg_policies where schemaname='private' and tablename='pedidos_exclusao')<>4 then raise exception 'FALHA policies'; end if;
 if not exists(select 1 from cron.job where jobname='alcateia-purga-privacidade' and active) then raise exception 'FALHA cron'; end if;
end $$;
rollback;
