do $$ begin
if exists(select 1 from auth.users where id::text like '90000000-0000-4000-8000-%') then raise exception 'fixture existente'; end if;
end $$;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
select ('90000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'corrida-'||n||'@example.test',now(),'{"fixture":"alcateia-concorrencia"}'::jsonb from generate_series(1,7)n;
insert into public.alcateias(id,nome,criador_id) values('91000000-0000-4000-8000-000000000001','Fixture concorrencia','90000000-0000-4000-8000-000000000001');
insert into public.membros_alcateia(alcateia_id,usuario_id,apelido,papel)
select '91000000-0000-4000-8000-000000000001',('90000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'Pessoa '||n,case when n<=2 then 'admin' else 'membro' end from generate_series(1,4)n;
insert into private.convites(alcateia_id,codigo_hash,criado_por)
select '91000000-0000-4000-8000-000000000001',encode(extensions.digest(codigo,'sha256'),'hex'),'90000000-0000-4000-8000-000000000001' from unnest(array['ABCDE23456','ABCDE23457'])codigo;
