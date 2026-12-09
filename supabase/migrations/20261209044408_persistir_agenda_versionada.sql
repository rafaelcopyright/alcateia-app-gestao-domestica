create extension if not exists btree_gist with schema extensions;
create table public.lembretes (
 id uuid primary key, alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 criado_por uuid, criacao_hash text not null, encerrado_em date check(encerrado_em between date '1900-01-01' and date '9999-12-31'),
 deleted_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version integer not null default 1 check(version>0), unique(id,alcateia_id),
 foreign key(criado_por,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (criado_por)
);
create table public.versoes_lembrete (
 id uuid primary key default gen_random_uuid(), alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 lembrete_id uuid not null, titulo text not null check(char_length(btrim(titulo)) between 1 and 120),
 data_ancora date not null check(data_ancora between date '1900-01-01' and date '9999-12-31'),
 hora time check(extract(second from hora)=0), fuso text not null check(char_length(fuso) between 1 and 100),
 responsavel_id uuid, recorrencia text not null check(recorrencia in ('unico','semanal','mensal')),
 vigencia_inicio date not null check(vigencia_inicio between date '1900-01-01' and date '9999-12-31'),
 vigencia_fim date check(vigencia_fim between date '1900-01-01' and date '9999-12-31'),
 substituida_em timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version integer not null default 1 check(version>0),
 foreign key(lembrete_id,alcateia_id) references public.lembretes(id,alcateia_id) on delete cascade,
 foreign key(responsavel_id,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (responsavel_id),
 check(vigencia_fim is null or vigencia_fim>vigencia_inicio),
 exclude using gist (lembrete_id extensions.gist_uuid_ops with =, daterange(vigencia_inicio,vigencia_fim,'[)') with &&) where (substituida_em is null)
);
create table public.conclusoes_lembrete (
 id uuid primary key default gen_random_uuid(), alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 lembrete_id uuid not null, data_ocorrencia date not null check(data_ocorrencia between date '1900-01-01' and date '9999-12-31'),
 concluido_por uuid, concluido_em timestamptz not null default now(), snapshot jsonb not null check(jsonb_typeof(snapshot)='object'),
 deleted_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version integer not null default 1 check(version>0), unique(lembrete_id,data_ocorrencia),
 foreign key(lembrete_id,alcateia_id) references public.lembretes(id,alcateia_id) on delete cascade,
 foreign key(concluido_por,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (concluido_por)
);
create index lembretes_familia on public.lembretes(alcateia_id);
create index lembretes_autor on public.lembretes(criado_por);
create index versoes_familia on public.versoes_lembrete(alcateia_id,lembrete_id);
create index versoes_serie on public.versoes_lembrete(lembrete_id);
create index versoes_responsavel on public.versoes_lembrete(responsavel_id);
create index conclusoes_familia_data on public.conclusoes_lembrete(alcateia_id,concluido_em);
create index conclusoes_autor on public.conclusoes_lembrete(concluido_por);
do $$
declare tabela text;
begin
 foreach tabela in array array['lembretes','versoes_lembrete','conclusoes_lembrete'] loop
  execute format('alter table public.%I enable row level security',tabela);
  execute format('create policy %I on public.%I for select to authenticated using(private.eh_membro(alcateia_id))',tabela||'_select',tabela);
  execute format('create policy %I on public.%I for insert to authenticated with check(false)',tabela||'_insert_negado',tabela);
  execute format('create policy %I on public.%I for update to authenticated using(false) with check(false)',tabela||'_update_negado',tabela);
  execute format('create policy %I on public.%I for delete to authenticated using(false)',tabela||'_delete_negado',tabela);
  execute format('revoke all on public.%I from public,anon,authenticated',tabela);
  execute format('grant select on public.%I to authenticated',tabela);
 end loop;
end $$;

create function private.hora_lembrete(valor text) returns time language plpgsql set search_path='' as $$
begin
 if valor is null or valor='' then return null; end if;
 if valor !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'horario_invalido' using errcode='22023'; end if;
 return valor::time;
end $$;

create function private.validar_lembrete(familia uuid, titulo text, ancora date, recorrencia text, responsavel uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if titulo is null or char_length(btrim(titulo)) not between 1 and 120 then raise exception 'titulo_invalido' using errcode='22023'; end if;
 if ancora is null or ancora not between date '1900-01-01' and date '9999-12-31' then raise exception 'data_invalida' using errcode='22023'; end if;
 if recorrencia is null or recorrencia not in ('unico','semanal','mensal') then raise exception 'recorrencia_invalida' using errcode='22023'; end if;
 if responsavel is not null and not exists(select 1 from public.membros_alcateia where id=responsavel and alcateia_id=familia and removido_at is null) then raise exception 'responsavel_invalido' using errcode='22023'; end if;
end $$;

create function private.exigir_serie(familia uuid, lembrete uuid) returns public.lembretes
language plpgsql security definer set search_path='' as $$
declare registro public.lembretes;
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia);
 select * into registro from public.lembretes where id=lembrete and alcateia_id=familia and deleted_at is null;
 if not found then raise exception 'lembrete_indisponivel' using errcode='42501'; end if;
 return registro;
end $$;

create function private.criar_lembrete(familia uuid, lembrete uuid, titulo_informado text, data_ancora_informada date, recorrencia_informada text, hora_informada text default null, responsavel_informado uuid default null) returns public.lembretes
language plpgsql security definer set search_path='' as $$
declare autor uuid; registro public.lembretes; horario time:=private.hora_lembrete(hora_informada); fingerprint text; fuso_familiar text;
begin
 select fuso into fuso_familiar from public.alcateias where id=familia for update;
 autor:=private.exigir_membro(familia);
 fingerprint:=encode(extensions.digest(jsonb_build_array(btrim(titulo_informado),data_ancora_informada,recorrencia_informada,horario,responsavel_informado)::text,'sha256'),'hex');
 select * into registro from public.lembretes where id=lembrete;
 if found then
  if registro.alcateia_id<>familia or registro.criado_por is distinct from autor or registro.criacao_hash<>fingerprint then raise exception 'chave_reutilizada' using errcode='22023'; end if;
  return registro;
 end if;
 if lembrete is null then raise exception 'entrada_invalida' using errcode='22023'; end if;
 perform private.validar_lembrete(familia,titulo_informado,data_ancora_informada,recorrencia_informada,responsavel_informado);
 insert into public.lembretes(id,alcateia_id,criado_por,criacao_hash) values(lembrete,familia,autor,fingerprint) returning * into registro;
 insert into public.versoes_lembrete(alcateia_id,lembrete_id,titulo,data_ancora,hora,fuso,responsavel_id,recorrencia,vigencia_inicio)
 values(familia,lembrete,btrim(titulo_informado),data_ancora_informada,horario,fuso_familiar,responsavel_informado,recorrencia_informada,data_ancora_informada);
 return registro;
end $$;

create function private.editar_lembrete(familia uuid, lembrete uuid, versao_esperada integer, data_corte date, titulo_informado text, data_ancora_informada date, recorrencia_informada text, hora_informada text default null, responsavel_informado uuid default null) returns public.lembretes
language plpgsql security definer set search_path='' as $$
declare registro public.lembretes:=private.exigir_serie(familia,lembrete); horario time:=private.hora_lembrete(hora_informada); fuso_familiar text; hoje date;
begin
 if registro.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 select fuso into fuso_familiar from public.alcateias where id=familia;
 hoje:=(now() at time zone fuso_familiar)::date;
 if data_corte is null or data_corte<hoje or data_corte>date '9999-12-31' then raise exception 'corte_invalido' using errcode='22023'; end if;
 if registro.encerrado_em is not null and registro.encerrado_em<data_corte then raise exception 'serie_encerrada' using errcode='22023'; end if;
 perform private.validar_lembrete(familia,titulo_informado,data_ancora_informada,recorrencia_informada,responsavel_informado);
 if recorrencia_informada='unico' and data_ancora_informada<data_corte then raise exception 'data_antes_corte' using errcode='22023'; end if;
 -- Guarda planejamento substituído sem fazê-lo disputar a mesma vigência ativa.
 update public.versoes_lembrete set substituida_em=now(),version=version+1,updated_at=now()
 where lembrete_id=lembrete and substituida_em is null and vigencia_inicio>=data_corte;
 update public.versoes_lembrete set vigencia_fim=data_corte,version=version+1,updated_at=now()
 where lembrete_id=lembrete and substituida_em is null and vigencia_inicio<data_corte and (vigencia_fim is null or vigencia_fim>data_corte);
 insert into public.versoes_lembrete(alcateia_id,lembrete_id,titulo,data_ancora,hora,fuso,responsavel_id,recorrencia,vigencia_inicio)
 values(familia,lembrete,btrim(titulo_informado),data_ancora_informada,horario,fuso_familiar,responsavel_informado,recorrencia_informada,data_corte);
 update public.lembretes set version=version+1,updated_at=now() where id=lembrete returning * into registro;
 return registro;
end $$;

create function private.versao_da_ocorrencia(familia uuid, lembrete uuid, data_informada date) returns public.versoes_lembrete
language plpgsql security definer set search_path='' as $$
declare versao public.versoes_lembrete; ultimo_dia integer; dia_esperado integer;
begin
 if data_informada is null or not exists(select 1 from public.lembretes where id=lembrete and alcateia_id=familia and deleted_at is null and (encerrado_em is null or data_informada<=encerrado_em)) then raise exception 'ocorrencia_indisponivel' using errcode='22023'; end if;
 select * into versao from public.versoes_lembrete where lembrete_id=lembrete and alcateia_id=familia and substituida_em is null
 and vigencia_inicio<=data_informada and (vigencia_fim is null or data_informada<vigencia_fim);
 if not found or data_informada<versao.data_ancora then raise exception 'ocorrencia_indisponivel' using errcode='22023'; end if;
 if versao.recorrencia='unico' and data_informada<>versao.data_ancora then raise exception 'ocorrencia_indisponivel' using errcode='22023'; end if;
 if versao.recorrencia='semanal' and (data_informada-versao.data_ancora)%7<>0 then raise exception 'ocorrencia_indisponivel' using errcode='22023'; end if;
 if versao.recorrencia='mensal' then
  ultimo_dia:=extract(day from (date_trunc('month',data_informada::timestamp)+interval '1 month - 1 day'))::integer;
  dia_esperado:=least(extract(day from versao.data_ancora)::integer,ultimo_dia);
  if extract(day from data_informada)::integer<>dia_esperado then raise exception 'ocorrencia_indisponivel' using errcode='22023'; end if;
 end if;
 return versao;
end $$;

create function private.concluir_ocorrencia(familia uuid, lembrete uuid, data_informada date, versao_serie integer) returns public.conclusoes_lembrete
language plpgsql security definer set search_path='' as $$
declare serie public.lembretes:=private.exigir_serie(familia,lembrete); versao public.versoes_lembrete; registro public.conclusoes_lembrete; autor uuid;
begin
 autor:=private.exigir_membro(familia);
 select * into registro from public.conclusoes_lembrete where lembrete_id=lembrete and data_ocorrencia=data_informada;
 if found and registro.deleted_at is null then return registro; end if;
 if serie.version is distinct from versao_serie then raise exception 'conflito' using errcode='40001'; end if;
 versao:=private.versao_da_ocorrencia(familia,lembrete,data_informada);
 insert into public.conclusoes_lembrete(alcateia_id,lembrete_id,data_ocorrencia,concluido_por,snapshot)
 values(familia,lembrete,data_informada,autor,jsonb_build_object('titulo',versao.titulo,'data',data_informada,'hora',versao.hora,'fuso',versao.fuso,'responsavel_id',versao.responsavel_id,'recorrencia',versao.recorrencia))
 on conflict(lembrete_id,data_ocorrencia) do update set deleted_at=null,concluido_por=excluded.concluido_por,concluido_em=now(),snapshot=excluded.snapshot,version=conclusoes_lembrete.version+1,updated_at=now()
 returning * into registro;
 return registro;
end $$;

create function private.reabrir_ocorrencia(familia uuid, lembrete uuid, data_informada date, versao_conclusao integer) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform private.exigir_serie(familia,lembrete);
 perform private.versao_da_ocorrencia(familia,lembrete,data_informada);
 update public.conclusoes_lembrete set deleted_at=now(),version=version+1,updated_at=now()
 where lembrete_id=lembrete and alcateia_id=familia and data_ocorrencia=data_informada and deleted_at is null and version=versao_conclusao;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
end $$;

create function private.encerrar_lembrete(familia uuid, lembrete uuid, versao_esperada integer, data_final date) returns void
language plpgsql security definer set search_path='' as $$
declare registro public.lembretes:=private.exigir_serie(familia,lembrete); hoje date;
begin
 if registro.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 select (now() at time zone fuso)::date into hoje from public.alcateias where id=familia;
 if data_final is null or data_final<hoje or data_final>date '9999-12-31' then raise exception 'corte_invalido' using errcode='22023'; end if;
 update public.lembretes set encerrado_em=data_final,version=version+1,updated_at=now() where id=lembrete;
end $$;

create function private.excluir_lembrete(familia uuid, lembrete uuid, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
declare registro public.lembretes:=private.exigir_serie(familia,lembrete);
begin
 if registro.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 update public.lembretes set deleted_at=now(),version=version+1,updated_at=now() where id=lembrete;
end $$;

create function public.criar_lembrete(familia uuid, lembrete uuid, titulo_informado text, data_ancora_informada date, recorrencia_informada text, hora_informada text default null, responsavel_informado uuid default null) returns public.lembretes language sql security invoker set search_path='' as $$ select private.criar_lembrete(familia,lembrete,titulo_informado,data_ancora_informada,recorrencia_informada,hora_informada,responsavel_informado); $$;
revoke all on function private.criar_lembrete(uuid,uuid,text,date,text,text,uuid),public.criar_lembrete(uuid,uuid,text,date,text,text,uuid) from public,anon,authenticated;
grant execute on function private.criar_lembrete(uuid,uuid,text,date,text,text,uuid),public.criar_lembrete(uuid,uuid,text,date,text,text,uuid) to authenticated;

create function public.editar_lembrete(familia uuid, lembrete uuid, versao_esperada integer, data_corte date, titulo_informado text, data_ancora_informada date, recorrencia_informada text, hora_informada text default null, responsavel_informado uuid default null) returns public.lembretes language sql security invoker set search_path='' as $$ select private.editar_lembrete(familia,lembrete,versao_esperada,data_corte,titulo_informado,data_ancora_informada,recorrencia_informada,hora_informada,responsavel_informado); $$;
revoke all on function private.editar_lembrete(uuid,uuid,integer,date,text,date,text,text,uuid),public.editar_lembrete(uuid,uuid,integer,date,text,date,text,text,uuid) from public,anon,authenticated;
grant execute on function private.editar_lembrete(uuid,uuid,integer,date,text,date,text,text,uuid),public.editar_lembrete(uuid,uuid,integer,date,text,date,text,text,uuid) to authenticated;

create function public.concluir_ocorrencia(familia uuid, lembrete uuid, data_informada date, versao_serie integer) returns public.conclusoes_lembrete language sql security invoker set search_path='' as $$ select private.concluir_ocorrencia(familia,lembrete,data_informada,versao_serie); $$;
revoke all on function private.concluir_ocorrencia(uuid,uuid,date,integer),public.concluir_ocorrencia(uuid,uuid,date,integer) from public,anon,authenticated;
grant execute on function private.concluir_ocorrencia(uuid,uuid,date,integer),public.concluir_ocorrencia(uuid,uuid,date,integer) to authenticated;

create function public.reabrir_ocorrencia(familia uuid, lembrete uuid, data_informada date, versao_conclusao integer) returns void language sql security invoker set search_path='' as $$ select private.reabrir_ocorrencia(familia,lembrete,data_informada,versao_conclusao); $$;
revoke all on function private.reabrir_ocorrencia(uuid,uuid,date,integer),public.reabrir_ocorrencia(uuid,uuid,date,integer) from public,anon,authenticated;
grant execute on function private.reabrir_ocorrencia(uuid,uuid,date,integer),public.reabrir_ocorrencia(uuid,uuid,date,integer) to authenticated;

create function public.encerrar_lembrete(familia uuid, lembrete uuid, versao_esperada integer, data_final date) returns void language sql security invoker set search_path='' as $$ select private.encerrar_lembrete(familia,lembrete,versao_esperada,data_final); $$;
revoke all on function private.encerrar_lembrete(uuid,uuid,integer,date),public.encerrar_lembrete(uuid,uuid,integer,date) from public,anon,authenticated;
grant execute on function private.encerrar_lembrete(uuid,uuid,integer,date),public.encerrar_lembrete(uuid,uuid,integer,date) to authenticated;

create function public.excluir_lembrete(familia uuid, lembrete uuid, versao_esperada integer) returns void language sql security invoker set search_path='' as $$ select private.excluir_lembrete(familia,lembrete,versao_esperada); $$;
revoke all on function private.excluir_lembrete(uuid,uuid,integer),public.excluir_lembrete(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function private.excluir_lembrete(uuid,uuid,integer),public.excluir_lembrete(uuid,uuid,integer) to authenticated;

revoke all on function private.hora_lembrete(text),private.validar_lembrete(uuid,text,date,text,uuid),private.exigir_serie(uuid,uuid),private.versao_da_ocorrencia(uuid,uuid,date) from public,anon,authenticated;

create or replace function private.remover_membro(familia uuid, membro_id uuid, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
declare alvo public.membros_alcateia; proprio uuid;
begin
 perform 1 from public.alcateias where id=familia for update;
 proprio:=private.exigir_membro(familia);
 if proprio<>membro_id then perform private.exigir_membro(familia,true); end if;
 select * into alvo from public.membros_alcateia where id=membro_id and alcateia_id=familia and removido_at is null;
 if alvo.id is null then raise exception 'sem_permissao' using errcode='42501'; end if;
 if alvo.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 if alvo.papel='admin' and (select count(*) from public.membros_alcateia where alcateia_id=familia and removido_at is null and papel='admin')<=1 then
 raise exception 'ultimo_admin' using errcode='23514'; end if;
 update public.membros_alcateia set removido_at=now(),version=version+1,updated_at=now() where id=membro_id;
 update private.convites set revogado_em=now() where alcateia_id=familia and criado_por=alvo.usuario_id and consumido_em is null;
 with alteradas as (
  update public.versoes_lembrete set responsavel_id=null,version=version+1,updated_at=now()
  where alcateia_id=familia and responsavel_id=membro_id returning lembrete_id
 ) update public.lembretes set version=version+1,updated_at=now() where id in (select lembrete_id from alteradas);
end $$;
alter publication supabase_realtime add table public.lembretes, public.versoes_lembrete, public.conclusoes_lembrete;
