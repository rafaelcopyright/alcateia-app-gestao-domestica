create table public.transacoes (
 id uuid primary key, alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 tipo text not null check(tipo in ('receita','despesa')),
 valor_centavos bigint not null check(valor_centavos between 1 and 99999999999),
 descricao text not null check(char_length(btrim(descricao)) between 1 and 200),
 categoria text not null check(categoria in ('moradia','mercado','contas','lazer','saude','transporte','outros')),
 data date not null check(data between date '1900-01-01' and date '9999-12-31'),
 status text not null check(status in ('pago','pendente')),
 autor_id uuid, criacao_hash text not null, deleted_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version integer not null default 1 check(version>0),
 foreign key(autor_id,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (autor_id)
);
create index transacoes_familia_data on public.transacoes(alcateia_id,data,id);
create index transacoes_autor on public.transacoes(autor_id);
create table public.orcamentos_mensais (
 id uuid primary key default gen_random_uuid(), alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 mes date not null check(mes between date '1900-01-01' and date '9999-12-01' and extract(day from mes)=1),
 limite_centavos bigint check(limite_centavos between 1 and 99999999999),
 criado_por uuid, alterado_por uuid,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version integer not null default 1 check(version>0),
 unique(alcateia_id,mes),
 foreign key(criado_por,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (criado_por),
 foreign key(alterado_por,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (alterado_por)
);
create index orcamentos_criador on public.orcamentos_mensais(criado_por);
create index orcamentos_editor on public.orcamentos_mensais(alterado_por);
do $$
declare tabela text;
begin
 foreach tabela in array array['transacoes','orcamentos_mensais'] loop
  execute format('alter table public.%I enable row level security',tabela);
  execute format('create policy %I on public.%I for select to authenticated using(private.eh_membro(alcateia_id))',tabela||'_select',tabela);
  execute format('create policy %I on public.%I for insert to authenticated with check(false)',tabela||'_insert_negado',tabela);
  execute format('create policy %I on public.%I for update to authenticated using(false) with check(false)',tabela||'_update_negado',tabela);
  execute format('create policy %I on public.%I for delete to authenticated using(false)',tabela||'_delete_negado',tabela);
  execute format('revoke all on public.%I from public,anon,authenticated',tabela);
  execute format('grant select on public.%I to authenticated',tabela);
 end loop;
end $$;

create function private.validar_centavos(valor numeric) returns void
language plpgsql set search_path='' as $$
begin
 if valor is null or not (valor>0 and valor<=99999999999 and valor=trunc(valor)) then raise exception 'valor_invalido' using errcode='22023'; end if;
end $$;
create function private.validar_transacao(tipo_informado text,valor_informado numeric,descricao_informada text,categoria_informada text,data_informada date,status_informado text) returns void
language plpgsql set search_path='' as $$
begin
 perform private.validar_centavos(valor_informado);
 if tipo_informado is null or tipo_informado not in ('receita','despesa') then raise exception 'tipo_financeiro_invalido' using errcode='22023'; end if;
 if status_informado is null or status_informado not in ('pago','pendente') then raise exception 'status_financeiro_invalido' using errcode='22023'; end if;
 if descricao_informada is null or char_length(btrim(descricao_informada)) not between 1 and 200 then raise exception 'descricao_invalida' using errcode='22023'; end if;
 if categoria_informada is null or categoria_informada not in ('moradia','mercado','contas','lazer','saude','transporte','outros') then raise exception 'categoria_invalida' using errcode='22023'; end if;
 if data_informada is null or data_informada not between date '1900-01-01' and date '9999-12-31' then raise exception 'data_invalida' using errcode='22023'; end if;
end $$;
create function private.criar_transacao(familia uuid,transacao uuid,tipo_informado text,valor_informado numeric,descricao_informada text,categoria_informada text,data_informada date,status_informado text) returns public.transacoes
language plpgsql security definer set search_path='' as $$
declare autor uuid; registro public.transacoes; fingerprint text;
begin
 perform 1 from public.alcateias where id=familia for update;
 autor:=private.exigir_membro(familia);
 perform private.validar_transacao(tipo_informado,valor_informado,descricao_informada,categoria_informada,data_informada,status_informado);
 if transacao is null then raise exception 'entrada_invalida' using errcode='22023'; end if;
 fingerprint:=encode(extensions.digest(jsonb_build_array(tipo_informado,valor_informado::bigint,btrim(descricao_informada),categoria_informada,data_informada,status_informado)::text,'sha256'),'hex');
 select * into registro from public.transacoes where id=transacao;
 if found then
  if registro.alcateia_id<>familia or registro.autor_id is distinct from autor or registro.criacao_hash<>fingerprint then raise exception 'chave_reutilizada' using errcode='22023'; end if;
  return registro;
 end if;
 insert into public.transacoes(id,alcateia_id,tipo,valor_centavos,descricao,categoria,data,status,autor_id,criacao_hash)
 values(transacao,familia,tipo_informado,valor_informado::bigint,btrim(descricao_informada),categoria_informada,data_informada,status_informado,autor,fingerprint) returning * into registro;
 return registro;
end $$;
create function private.editar_transacao(familia uuid,transacao uuid,versao_esperada integer,tipo_informado text,valor_informado numeric,descricao_informada text,categoria_informada text,data_informada date,status_informado text) returns public.transacoes
language plpgsql security definer set search_path='' as $$
declare registro public.transacoes;
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia);
 perform private.validar_transacao(tipo_informado,valor_informado,descricao_informada,categoria_informada,data_informada,status_informado);
 update public.transacoes set tipo=tipo_informado,valor_centavos=valor_informado::bigint,descricao=btrim(descricao_informada),categoria=categoria_informada,data=data_informada,status=status_informado,version=version+1,updated_at=now()
 where id=transacao and alcateia_id=familia and version=versao_esperada and deleted_at is null returning * into registro;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
 return registro;
end $$;
create function private.marcar_transacao(familia uuid,transacao uuid,versao_esperada integer,status_informado text) returns public.transacoes
language plpgsql security definer set search_path='' as $$
declare registro public.transacoes;
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia);
 if status_informado is null or status_informado not in ('pago','pendente') then raise exception 'status_financeiro_invalido' using errcode='22023'; end if;
 update public.transacoes set status=status_informado,version=version+1,updated_at=now()
 where id=transacao and alcateia_id=familia and version=versao_esperada and deleted_at is null returning * into registro;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
 return registro;
end $$;
create function private.excluir_transacao(familia uuid,transacao uuid,versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia);
 update public.transacoes set deleted_at=now(),version=version+1,updated_at=now() where id=transacao and alcateia_id=familia and version=versao_esperada and deleted_at is null;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
end $$;
create function private.definir_orcamento(familia uuid,mes_informado date,versao_esperada integer default 0,limite_informado numeric default null) returns public.orcamentos_mensais
language plpgsql security definer set search_path='' as $$
declare autor uuid; registro public.orcamentos_mensais;
begin
 perform 1 from public.alcateias where id=familia for update;
 autor:=private.exigir_membro(familia,true);
 if mes_informado is null or mes_informado not between date '1900-01-01' and date '9999-12-01' or extract(day from mes_informado)<>1 then raise exception 'mes_invalido' using errcode='22023'; end if;
 if versao_esperada is null or versao_esperada<0 then raise exception 'conflito' using errcode='40001'; end if;
 if limite_informado is not null then perform private.validar_centavos(limite_informado); end if;
 select * into registro from public.orcamentos_mensais where alcateia_id=familia and mes=mes_informado;
 if not found then
  if versao_esperada<>0 then raise exception 'conflito' using errcode='40001'; end if;
  insert into public.orcamentos_mensais(alcateia_id,mes,limite_centavos,criado_por,alterado_por) values(familia,mes_informado,limite_informado::bigint,autor,autor) returning * into registro;
  return registro;
 end if;
 -- Retry do mesmo estado desejado e versão imediatamente seguinte é idempotente.
 if registro.version::bigint=versao_esperada::bigint+1 and registro.limite_centavos is not distinct from limite_informado then return registro; end if;
 if registro.version<>versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 if registro.limite_centavos is not distinct from limite_informado then return registro; end if;
 update public.orcamentos_mensais set limite_centavos=limite_informado::bigint,alterado_por=autor,version=version+1,updated_at=now() where id=registro.id returning * into registro;
 return registro;
end $$;

create function public.criar_transacao(familia uuid,transacao uuid,tipo_informado text,valor_informado numeric,descricao_informada text,categoria_informada text,data_informada date,status_informado text) returns public.transacoes
language sql security invoker set search_path='' as $$ select private.criar_transacao(familia,transacao,tipo_informado,valor_informado,descricao_informada,categoria_informada,data_informada,status_informado); $$;
revoke all on function public.criar_transacao(uuid,uuid,text,numeric,text,text,date,text),private.criar_transacao(uuid,uuid,text,numeric,text,text,date,text) from public,anon,authenticated;
grant execute on function public.criar_transacao(uuid,uuid,text,numeric,text,text,date,text),private.criar_transacao(uuid,uuid,text,numeric,text,text,date,text) to authenticated;

create function public.editar_transacao(familia uuid,transacao uuid,versao_esperada integer,tipo_informado text,valor_informado numeric,descricao_informada text,categoria_informada text,data_informada date,status_informado text) returns public.transacoes
language sql security invoker set search_path='' as $$ select private.editar_transacao(familia,transacao,versao_esperada,tipo_informado,valor_informado,descricao_informada,categoria_informada,data_informada,status_informado); $$;
revoke all on function public.editar_transacao(uuid,uuid,integer,text,numeric,text,text,date,text),private.editar_transacao(uuid,uuid,integer,text,numeric,text,text,date,text) from public,anon,authenticated;
grant execute on function public.editar_transacao(uuid,uuid,integer,text,numeric,text,text,date,text),private.editar_transacao(uuid,uuid,integer,text,numeric,text,text,date,text) to authenticated;

create function public.marcar_transacao(familia uuid,transacao uuid,versao_esperada integer,status_informado text) returns public.transacoes
language sql security invoker set search_path='' as $$ select private.marcar_transacao(familia,transacao,versao_esperada,status_informado); $$;
revoke all on function public.marcar_transacao(uuid,uuid,integer,text),private.marcar_transacao(uuid,uuid,integer,text) from public,anon,authenticated;
grant execute on function public.marcar_transacao(uuid,uuid,integer,text),private.marcar_transacao(uuid,uuid,integer,text) to authenticated;

create function public.excluir_transacao(familia uuid,transacao uuid,versao_esperada integer) returns void
language sql security invoker set search_path='' as $$ select private.excluir_transacao(familia,transacao,versao_esperada); $$;
revoke all on function public.excluir_transacao(uuid,uuid,integer),private.excluir_transacao(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.excluir_transacao(uuid,uuid,integer),private.excluir_transacao(uuid,uuid,integer) to authenticated;

create function public.definir_orcamento(familia uuid,mes_informado date,versao_esperada integer default 0,limite_informado numeric default null) returns public.orcamentos_mensais
language sql security invoker set search_path='' as $$ select private.definir_orcamento(familia,mes_informado,versao_esperada,limite_informado); $$;
revoke all on function public.definir_orcamento(uuid,date,integer,numeric),private.definir_orcamento(uuid,date,integer,numeric) from public,anon,authenticated;
grant execute on function public.definir_orcamento(uuid,date,integer,numeric),private.definir_orcamento(uuid,date,integer,numeric) to authenticated;

revoke all on function private.validar_centavos(numeric),private.validar_transacao(text,numeric,text,text,date,text) from public,anon,authenticated;
alter publication supabase_realtime add table public.transacoes,public.orcamentos_mensais;
