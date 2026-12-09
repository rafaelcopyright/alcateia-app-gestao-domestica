begin;
do $$ begin if exists(select 1 from auth.users where id in ('b1000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000002')) then raise exception 'fixture existente'; end if; end $$;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) select ('b1000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'financas-corrida-'||n||'@example.test',now(),'{"fixture":"alcateia-financas-concorrencia"}'::jsonb from generate_series(1,2)n;
insert into public.alcateias(id,nome,criador_id) values('b2000000-0000-4000-8000-000000000001','Fixture financas concorrencia','b1000000-0000-4000-8000-000000000001');
insert into public.membros_alcateia(alcateia_id,usuario_id,apelido,papel) select 'b2000000-0000-4000-8000-000000000001',('b1000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'Admin '||n,'admin' from generate_series(1,2)n;
set local role authenticated;
select set_config('request.jwt.claim.sub','b1000000-0000-4000-8000-000000000001',true);
select public.criar_transacao('b2000000-0000-4000-8000-000000000001','b3000000-0000-4000-8000-000000000001','despesa',1000,'Concorrência','outros','2026-12-09','pendente');
commit;
