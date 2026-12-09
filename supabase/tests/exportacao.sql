begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
select ('c1000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'exportacao-'||n||'@example.test',now(),'{}'::jsonb from generate_series(1,4)n;
set local role authenticated;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000001',true);
select public.criar_alcateia('Exportação A','Autor A','c2000000-0000-4000-8000-000000000001');
select set_config('teste.convite',(public.gerar_convite('c2000000-0000-4000-8000-000000000001')->'convite'->>'codigo'),true);
do $$
declare familia uuid:='c2000000-0000-4000-8000-000000000001'; lista uuid; numero integer; documento jsonb;
begin
 select id into lista from public.listas_compras where alcateia_id=familia;
 for numero in 1..1001 loop perform public.adicionar_item(familia,lista,gen_random_uuid(),'Exportação '||numero); end loop;
 perform public.criar_transacao(familia,'c3000000-0000-4000-8000-000000000001','despesa',10,'Histórico autorizado','outros','2026-12-09','pago');
 perform public.excluir_transacao(familia,'c3000000-0000-4000-8000-000000000001',1);
 documento:=public.exportar_dados();
 if documento->>'formato'<>'1' or jsonb_array_length(documento->'itens_compra')<>1001 then raise exception 'FALHA truncamento/formato'; end if;
 if jsonb_array_length(documento->'transacoes')<>1 or documento->'transacoes'->0->>'deleted_at' is null then raise exception 'FALHA histórico autorizado'; end if;
 if documento::text~'criacao_hash|codigo_hash|convite|encrypted_password|access_token|refresh_token' then raise exception 'FALHA segredo'; end if;
end $$;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000002',true);
select public.entrar_com_convite(current_setting('teste.convite'),'Nome removido',gen_random_uuid());
select public.remover_membro(alcateia_id,id,version) from public.membros_alcateia where usuario_id=auth.uid() and removido_at is null;
do $$ declare documento jsonb:=public.exportar_dados(); begin
 if documento->'alcateia'<>'null'::jsonb or jsonb_array_length(documento->'itens_compra')<>0 then raise exception 'FALHA acesso revogado'; end if;
end $$;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000003',true);
select public.criar_alcateia('Exportação B','Autor B','c2000000-0000-4000-8000-000000000002');
do $$ declare documento jsonb:=public.exportar_dados(); begin
 if documento->'alcateia'->>'nome'<>'Exportação B' or jsonb_array_length(documento->'itens_compra')<>0 or documento::text like '%c2000000-0000-4000-8000-000000000001%' then raise exception 'FALHA isolamento'; end if;
end $$;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000001',true);
do $$ declare documento jsonb:=public.exportar_dados(); begin
 if documento::text like '%Nome removido%' or documento::text like '%c1000000-0000-4000-8000-000000000002%' or documento::text like '%c1000000-0000-4000-8000-000000000003%' then raise exception 'FALHA identificação de outro usuário'; end if;
 if documento->'conta'->>'usuario_id'<>auth.uid()::text then raise exception 'FALHA conta própria'; end if;
end $$;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000004',true);
select public.salvar_perfil('Sem família');
do $$ declare documento jsonb:=public.exportar_dados(); begin
 if documento->'conta'->'perfil'->>'apelido'<>'Sem família' or documento->'alcateia'<>'null'::jsonb then raise exception 'FALHA perfil sem família'; end if;
end $$;
set local role anon;
do $$ begin
 begin perform public.exportar_dados(); raise exception 'FALHA anon'; exception when insufficient_privilege then null; end;
end $$;
reset role;
do $$ begin
 if (select prosecdef or provolatile<>'s' from pg_proc where oid='public.exportar_dados()'::regprocedure) then raise exception 'FALHA função deve ser STABLE invoker'; end if;
end $$;
rollback;
