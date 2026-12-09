create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema private revoke all on tables from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public, anon, authenticated;

create table public.perfis (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  apelido text not null check (char_length(btrim(apelido)) between 2 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0)
);
create table public.alcateias (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  fuso text not null default 'America/Sao_Paulo',
  status text not null default 'ativa' check (status in ('ativa','exclusao_pendente')),
  criador_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0)
);
create table public.membros_alcateia (
  id uuid primary key default gen_random_uuid(),
  alcateia_id uuid not null references public.alcateias(id) on delete cascade,
  usuario_id uuid references auth.users(id) on delete set null,
  apelido text not null check (char_length(btrim(apelido)) between 2 and 60),
  papel text not null default 'membro' check (papel in ('admin','membro')),
  removido_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0),
  unique (id, alcateia_id)
);
create unique index membros_usuario_ativo on public.membros_alcateia(usuario_id) where removido_at is null;
create index membros_familia_ativos on public.membros_alcateia(alcateia_id, usuario_id) where removido_at is null;
create index alcateias_criador on public.alcateias(criador_id);

create function private.exigir_usuario() returns uuid
language plpgsql security definer set search_path = '' as $$
declare identidade uuid := auth.uid();
begin
  if identidade is null or not exists (
    select 1 from auth.users where id = identidade and email_confirmed_at is not null
      and coalesce(is_anonymous, false) = false and deleted_at is null
      and (banned_until is null or banned_until < now())
  ) then raise exception 'nao_autenticado' using errcode = '28000'; end if;
  return identidade;
end;
$$;
create function private.eh_membro(familia uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.membros_alcateia m join public.alcateias a on a.id=m.alcateia_id
    where m.alcateia_id=familia and m.usuario_id=(select auth.uid())
      and m.removido_at is null and a.status='ativa'
  );
$$;
create function private.exigir_membro(familia uuid, somente_admin boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare vinculo public.membros_alcateia;
begin
  perform private.exigir_usuario();
  select m.* into vinculo from public.membros_alcateia m
    join public.alcateias a on a.id=m.alcateia_id
    where m.alcateia_id=familia and m.usuario_id=auth.uid()
      and m.removido_at is null and a.status='ativa';
  if vinculo.id is null or (somente_admin and vinculo.papel <> 'admin') then
    raise exception 'sem_permissao' using errcode='42501';
  end if;
  return vinculo.id;
end;
$$;
create function private.salvar_perfil(apelido_informado text) returns public.perfis
language plpgsql security definer set search_path = '' as $$
declare identidade uuid := private.exigir_usuario(); resultado public.perfis; nome text := btrim(apelido_informado);
begin
  if nome is null or char_length(nome) not between 2 and 60 then
    raise exception 'apelido_invalido' using errcode='22023';
  end if;
  insert into public.perfis(usuario_id,apelido) values(identidade,nome)
    on conflict(usuario_id) do update set apelido=excluded.apelido, updated_at=now(), version=perfis.version+1
    returning * into resultado;
  update public.membros_alcateia set apelido=nome,updated_at=now(),version=version+1
    where usuario_id=identidade and removido_at is null;
  return resultado;
end;
$$;
create function public.salvar_perfil(apelido_informado text) returns public.perfis
language sql security invoker set search_path = '' as $$
  select private.salvar_perfil(apelido_informado);
$$;

alter table public.perfis enable row level security;
alter table public.alcateias enable row level security;
alter table public.membros_alcateia enable row level security;
create policy perfis_select on public.perfis for select to authenticated using(usuario_id=(select auth.uid()));
create policy alcateias_select on public.alcateias for select to authenticated using(private.eh_membro(id));
create policy membros_select on public.membros_alcateia for select to authenticated using(private.eh_membro(alcateia_id));
do $$
declare tabela text;
begin
  foreach tabela in array array['perfis','alcateias','membros_alcateia'] loop
    execute format('create policy %I on public.%I for insert to authenticated with check(false)',tabela||'_insert_negado',tabela);
    execute format('create policy %I on public.%I for update to authenticated using(false) with check(false)',tabela||'_update_negado',tabela);
    execute format('create policy %I on public.%I for delete to authenticated using(false)',tabela||'_delete_negado',tabela);
    execute format('revoke all on public.%I from public, anon, authenticated',tabela);
    execute format('grant select on public.%I to authenticated',tabela);
  end loop;
end $$;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.eh_membro(uuid), private.salvar_perfil(text) to authenticated;
revoke all on function public.salvar_perfil(text) from public, anon;
grant execute on function public.salvar_perfil(text) to authenticated;
