begin;
do $$ begin if exists(select 1 from auth.users where id in ('81000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000002')) then raise exception 'fixture existente'; end if; end $$;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) select ('81000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'agenda-corrida-'||n||'@example.test',now(),'{"fixture":"alcateia-agenda-concorrencia"}'::jsonb from generate_series(1,2)n;
insert into public.alcateias(id,nome,criador_id) values('82000000-0000-4000-8000-000000000001','Fixture agenda concorrencia','81000000-0000-4000-8000-000000000001');
insert into public.membros_alcateia(alcateia_id,usuario_id,apelido,papel) select '82000000-0000-4000-8000-000000000001',('81000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'Pessoa '||n,case when n=1 then 'admin' else 'membro' end from generate_series(1,2)n;
set local role authenticated;
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000001',true);
select public.criar_lembrete('82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000001','Agenda simultânea','2026-12-09','unico');
commit;
