begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) values
('10000000-0000-4000-8000-000000000001','identidade-a@example.test',now(),'{}'),
('10000000-0000-4000-8000-000000000002','identidade-b@example.test',now(),'{}');
insert into public.perfis(usuario_id,apelido) values
('10000000-0000-4000-8000-000000000001','Pessoa A'),('10000000-0000-4000-8000-000000000002','Pessoa B');
insert into public.alcateias(id,nome,criador_id) values
('20000000-0000-4000-8000-000000000001','Casa A','10000000-0000-4000-8000-000000000001'),
('20000000-0000-4000-8000-000000000002','Casa B','10000000-0000-4000-8000-000000000002');
insert into public.membros_alcateia(alcateia_id,usuario_id,apelido,papel) values
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Pessoa A','membro'),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','Pessoa B','admin');
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
do $$
begin
  if (select count(*) from public.alcateias) <> 1 then raise exception 'FALHA isolamento familia'; end if;
  if (select count(*) from public.membros_alcateia) <> 1 then raise exception 'FALHA isolamento membros'; end if;
  if (select count(*) from public.perfis) <> 1 then raise exception 'FALHA isolamento perfil'; end if;
  begin
    update public.membros_alcateia set papel='admin';
    raise exception 'FALHA UPDATE direto permitido';
  exception when insufficient_privilege then null; end;
  perform public.salvar_perfil('Apelido alterado');
  if not exists(select 1 from public.perfis where apelido='Apelido alterado' and version=2) then raise exception 'FALHA perfil'; end if;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
do $$ begin
  if not exists(select 1 from public.alcateias where nome='Casa B') or (select count(*) from public.alcateias)<>1 then
    raise exception 'FALHA isolamento B'; end if;
end $$;
set local role anon;
do $$ begin
  begin
    perform * from public.perfis;
    raise exception 'FALHA anon permitido';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
do $$ begin
  if exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r' and not c.relrowsecurity) then raise exception 'FALHA RLS'; end if;
  if (select count(*) from pg_policies where schemaname='public' and tablename in ('perfis','alcateias','membros_alcateia'))<>12 then raise exception 'FALHA policies'; end if;
end $$;
select 'T04: isolamento A/B, perfil, anon, DML direto e 12 policies aprovados' as resultado;
rollback;
