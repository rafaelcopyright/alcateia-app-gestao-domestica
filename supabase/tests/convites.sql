begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
select ('10000000-0000-4000-8000-'||lpad(numero::text,12,'0'))::uuid,'convite-'||numero||'@example.test',now(),'{}'::jsonb from generate_series(1,7) numero;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
do $$
declare resposta jsonb; repeticao jsonb; convite text; familia uuid := '20000000-0000-4000-8000-000000000001';
begin
 resposta:=public.criar_alcateia('Casa Teste','Admin Teste',familia);
 if not (resposta->>'ok')::boolean then raise exception 'FALHA criar %',resposta; end if;
 perform set_config('teste.convite',resposta#>>'{convite,codigo}',true);
 repeticao:=public.criar_alcateia('Casa Teste','Admin Teste',familia);
 if not (repeticao->>'convite_precisa_regenerar')::boolean or (select count(*) from public.alcateias)<>1 then raise exception 'FALHA retry'; end if;
 repeticao:=public.criar_alcateia('Outro nome','Admin Teste',familia);
 if repeticao->>'erro'<>'chave_reutilizada' then raise exception 'FALHA payload'; end if;
 if (select count(*) from public.listas_compras where principal)<>1 then raise exception 'FALHA principal'; end if;
 begin
 perform public.alterar_papel(familia,(select id from public.membros_alcateia limit 1),'membro',1);
 raise exception 'FALHA ultimo admin';
 exception when check_violation then null; end;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
do $$
declare resposta jsonb; chave uuid := '30000000-0000-4000-8000-000000000002';
begin
 resposta:=public.entrar_com_convite(current_setting('teste.convite'),'Membro Teste',chave);
 if not (resposta->>'ok')::boolean then raise exception 'FALHA entrar %',resposta; end if;
 resposta:=public.entrar_com_convite(current_setting('teste.convite'),'Membro Teste',chave);
 if not (resposta->>'ok')::boolean then raise exception 'FALHA retry entrada %',resposta; end if;
 begin
 perform public.gerar_convite('20000000-0000-4000-8000-000000000001',null);
 raise exception 'FALHA convite por membro';
 exception when insufficient_privilege then null; end;
 begin
 perform public.alterar_papel('20000000-0000-4000-8000-000000000001',(select id from public.membros_alcateia where usuario_id=auth.uid()),'admin',1);
 raise exception 'FALHA autoelevacao';
 exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000007',true);
do $$
declare resposta jsonb; indice integer;
begin
 for indice in 1..5 loop
 resposta:=public.entrar_com_convite('INVALIDO','Sem Familia',gen_random_uuid());
 if resposta->>'erro'<>'convite_indisponivel' then raise exception 'FALHA tentativa %: %',indice,resposta; end if;
 end loop;
 resposta:=public.entrar_com_convite('INVALIDO','Sem Familia',gen_random_uuid());
 if resposta->>'erro'<>'limite_de_tentativas' then raise exception 'FALHA limiter'; end if;
end $$;
reset role;
do $$ begin
 if (select quantidade from private.tentativas_convite where usuario_id='10000000-0000-4000-8000-000000000007')<>5 then raise exception 'FALHA contador revertido'; end if;
end $$;
update private.tentativas_convite set janela_inicio=now()-interval '16 minutes' where usuario_id='10000000-0000-4000-8000-000000000007';
set local role authenticated;
do $$ declare resposta jsonb; begin
 resposta:=public.entrar_com_convite('INVALIDO','Sem Familia',gen_random_uuid());
 if resposta->>'erro'<>'convite_indisponivel' then raise exception 'FALHA janela'; end if;
end $$;
reset role;
select 'T05: criação/retry/lista, convite/retry, admin, contador e janela aprovados' as resultado;
rollback;
