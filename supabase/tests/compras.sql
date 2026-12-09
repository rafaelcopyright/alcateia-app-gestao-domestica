begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
select ('51000000-0000-4000-8000-'||lpad(numero::text,12,'0'))::uuid,'compras-'||numero||'@example.test',now(),'{}'::jsonb from generate_series(1,3) numero;
set local role authenticated;
select set_config('request.jwt.claim.sub','51000000-0000-4000-8000-000000000001',true);
select public.criar_alcateia('Compras A','Admin A','52000000-0000-4000-8000-000000000001');
select set_config('teste.lista_a',(select id::text from public.listas_compras where principal),true);
select set_config('teste.convite',(public.gerar_convite('52000000-0000-4000-8000-000000000001')->'convite'->>'codigo'),true);
select set_config('request.jwt.claim.sub','51000000-0000-4000-8000-000000000002',true);
select public.entrar_com_convite(current_setting('teste.convite'),'Membro A',gen_random_uuid());
do $$
declare familia uuid:='52000000-0000-4000-8000-000000000001'; lista uuid:=current_setting('teste.lista_a')::uuid;
 item uuid:='53000000-0000-4000-8000-000000000001'; outro uuid:='53000000-0000-4000-8000-000000000002';
 registro public.itens_compra; segunda public.listas_compras; resultado jsonb;
begin
 registro:=public.adicionar_item(familia,lista,item,'Banana',1.25,'hortifruti');
 if registro.criado_por<>(select id from public.membros_alcateia where usuario_id=auth.uid()) then raise exception 'FALHA autoria'; end if;
 perform public.adicionar_item(familia,lista,item,'Banana',1.25,'hortifruti');
 if (select count(*) from public.itens_compra)<>1 then raise exception 'FALHA retry'; end if;
 begin perform public.adicionar_item(familia,lista,item,'Maçã',1.25,'hortifruti'); raise exception 'FALHA payload'; exception when invalid_parameter_value then null; end;
 begin perform public.adicionar_item(familia,lista,outro,'Maçã',0,'hortifruti'); raise exception 'FALHA quantidade zero'; exception when invalid_parameter_value then null; end;
 begin perform public.adicionar_item(familia,lista,outro,'Maçã',1.0001,'hortifruti'); raise exception 'FALHA precisão'; exception when invalid_parameter_value then null; end;
 begin perform public.adicionar_item(familia,lista,outro,'Maçã',1,'INVALIDA'); raise exception 'FALHA categoria'; exception when invalid_parameter_value then null; end;
 registro:=public.marcar_item(familia,lista,item,true,1);
 if registro.comprado_por<>registro.criado_por or registro.version<>2 then raise exception 'FALHA marcação'; end if;
 begin perform public.editar_item(familia,lista,item,'Banana',2,'hortifruti',1); raise exception 'FALHA CAS'; exception when serialization_failure then null; end;
 resultado:=public.limpar_comprados(familia,lista,jsonb_build_array(jsonb_build_object('id',item,'version',1)));
 if (resultado->>'ignorados')::integer<>1 then raise exception 'FALHA limpeza versão antiga'; end if;
 perform public.marcar_item(familia,lista,item,false,2);
 resultado:=public.limpar_comprados(familia,lista,jsonb_build_array(jsonb_build_object('id',item,'version',3)));
 if (resultado->>'ignorados')::integer<>1 then raise exception 'FALHA limpeza desmarcado'; end if;
 perform public.marcar_item(familia,lista,item,true,3);
 resultado:=public.limpar_comprados(familia,lista,jsonb_build_array(jsonb_build_object('id',item,'version',4)));
 if jsonb_array_length(resultado->'alterados')<>1 or not exists(select 1 from public.itens_compra where id=item and deleted_at is not null) then raise exception 'FALHA tombstone'; end if;
 perform public.restaurar_comprados(familia,lista,resultado->'alterados');
 if not exists(select 1 from public.itens_compra where id=item and deleted_at is null and version=6 and comprado) then raise exception 'FALHA desfazer'; end if;
 segunda:=public.criar_lista(familia,'54000000-0000-4000-8000-000000000001','Farmácia');
 perform public.criar_lista(familia,segunda.id,'Farmácia');
 begin perform public.criar_lista(familia,gen_random_uuid(),' farmácia '); raise exception 'FALHA nome duplicado'; exception when unique_violation then null; end;
 perform public.fixar_lista(familia,segunda.id,1);
 if (select count(*) from public.listas_compras where principal and deleted_at is null)<>1 then raise exception 'FALHA principal'; end if;
 perform public.excluir_lista(familia,segunda.id,2);
 if not (select principal from public.listas_compras where id=lista) then raise exception 'FALHA troca principal'; end if;
 begin perform public.excluir_lista(familia,lista,(select version from public.listas_compras where id=lista)); raise exception 'FALHA última lista'; exception when check_violation then null; end;
 begin update public.itens_compra set comprado=false where id=item; raise exception 'FALHA UPDATE direto'; exception when insufficient_privilege then null; end;
 begin delete from public.itens_compra where id=item; raise exception 'FALHA DELETE direto'; exception when insufficient_privilege then null; end;
 begin insert into public.itens_compra(id,alcateia_id,lista_id,nome,categoria,criacao_hash) values(gen_random_uuid(),familia,lista,'Intruso','outros','hash'); raise exception 'FALHA INSERT direto'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','51000000-0000-4000-8000-000000000003',true);
select public.criar_alcateia('Compras B','Admin B','52000000-0000-4000-8000-000000000003');
do $$ begin
 if exists(select 1 from public.itens_compra) then raise exception 'FALHA leitura cruzada'; end if;
 begin perform public.marcar_item('52000000-0000-4000-8000-000000000001',current_setting('teste.lista_a')::uuid,'53000000-0000-4000-8000-000000000001',false,6); raise exception 'FALHA RPC cruzada'; exception when insufficient_privilege then null; end;
 begin perform public.adicionar_item('52000000-0000-4000-8000-000000000003',current_setting('teste.lista_a')::uuid,gen_random_uuid(),'Intruso',null,'outros'); raise exception 'FALHA lista cruzada'; exception when insufficient_privilege then null; end;
end $$;
reset role;
do $$ begin
 begin insert into public.itens_compra(id,alcateia_id,lista_id,nome,categoria,criacao_hash) values(gen_random_uuid(),'52000000-0000-4000-8000-000000000003',current_setting('teste.lista_a')::uuid,'FK','outros','hash'); raise exception 'FALHA FK composta'; exception when foreign_key_violation then null; end;
 if (select count(*) from pg_policies where schemaname='public' and tablename='itens_compra')<>4 then raise exception 'FALHA policies'; end if;
end $$;
set local role anon;
do $$ begin
 begin perform count(*) from public.itens_compra; raise exception 'FALHA anon'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'T09: RLS, autoria, validação, retry, CAS, limpeza/desfazer, principal e FK aprovados' as resultado;
rollback;
