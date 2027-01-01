-- Somente no banco de testes isolado.
begin;
do $$
declare
 titular uuid := gen_random_uuid(); convidado uuid := gen_random_uuid();
 destino uuid := gen_random_uuid(); origem uuid := gen_random_uuid();
 sessao uuid := gen_random_uuid(); chave uuid := gen_random_uuid(); convite text;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
 select id,id::text||'@example.test',now(),'{}'::jsonb from unnest(array[titular,convidado]) id;
 insert into auth.sessions(id,user_id) values(sessao,convidado);
 perform set_config('request.jwt.claim.sub',titular::text,true);
 convite:=public.criar_alcateia('Destino','Titular',destino)#>>'{convite,codigo}';
 perform set_config('request.jwt.claim.sub',convidado::text,true);
 perform public.criar_alcateia('Origem','Convidado',origem);
 if has_function_privilege('authenticated','public.trocar_casa_individual(uuid,uuid,uuid,uuid,text,text)','execute') then raise exception 'acesso direto'; end if;
 begin
   perform public.trocar_casa_individual(convidado,origem,chave,sessao,'Outra',convite);
   raise exception 'aceitou nome incorreto';
 exception when invalid_parameter_value then null; end;
 begin
   perform public.trocar_casa_individual(convidado,origem,chave,sessao,'Origem','ALC-00000-00000');
   raise exception 'aceitou convite incorreto';
 exception when raise_exception then if sqlerrm<>'convite_indisponivel' then raise; end if; end;
 if not exists(select 1 from public.alcateias where id=origem) then raise exception 'perdeu origem'; end if;
 begin
   insert into public.listas_compras(alcateia_id,nome) values(origem,'Extra');
   perform public.trocar_casa_individual(convidado,origem,chave,sessao,'Origem',convite);
   raise exception 'apagou dados';
 exception when raise_exception then if sqlerrm<>'casa_nao_vazia' then raise; end if; end;
 begin
   insert into public.membros_alcateia(alcateia_id,usuario_id,apelido,removido_at) values(origem,titular,'Anterior',now());
   perform public.trocar_casa_individual(convidado,origem,chave,sessao,'Origem',convite);
   raise exception 'apagou histórico';
 exception when raise_exception then if sqlerrm<>'casa_nao_vazia' then raise; end if; end;
 perform public.trocar_casa_individual(convidado,origem,chave,sessao,'Origem',convite);
 perform public.trocar_casa_individual(convidado,origem,chave,sessao,'Origem',convite);
 if exists(select 1 from public.alcateias where id=origem)
 or (select count(*) from public.membros_alcateia where alcateia_id=destino and removido_at is null)<>2
 or not exists(select 1 from auth.users where id=convidado) then raise exception 'troca incompleta'; end if;
end $$;
rollback;
