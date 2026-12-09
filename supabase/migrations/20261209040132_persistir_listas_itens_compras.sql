alter table public.listas_compras add column criado_por uuid, add column criacao_hash text;
alter table public.listas_compras add constraint listas_autor_familia foreign key(criado_por,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (criado_por);
update public.listas_compras l set criado_por=m.id from public.membros_alcateia m join public.alcateias a on a.id=m.alcateia_id and a.criador_id=m.usuario_id where l.alcateia_id=a.id;
create index listas_autor on public.listas_compras(criado_por);
create index listas_familia on public.listas_compras(alcateia_id);

create table public.itens_compra (
 id uuid primary key, alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 lista_id uuid not null, nome text not null check(char_length(btrim(nome)) between 1 and 120),
 quantidade numeric check(quantidade>0 and quantidade<=9999.999 and quantidade=trunc(quantidade,3)),
 categoria text not null check(categoria in ('hortifruti','acougue','limpeza','mercearia','outros')),
 comprado boolean not null default false, comprado_por uuid, comprado_em timestamptz,
 criado_por uuid, criacao_hash text not null, deleted_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version integer not null default 1 check(version>0),
 foreign key(lista_id,alcateia_id) references public.listas_compras(id,alcateia_id) on delete cascade,
 foreign key(criado_por,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (criado_por),
 foreign key(comprado_por,alcateia_id) references public.membros_alcateia(id,alcateia_id) on delete set null (comprado_por),
 check((comprado and comprado_em is not null) or (not comprado and comprado_por is null and comprado_em is null))
);
create index itens_familia_lista on public.itens_compra(alcateia_id,lista_id,created_at);
create index itens_lista on public.itens_compra(lista_id);
create index itens_autor on public.itens_compra(criado_por);
create index itens_comprador on public.itens_compra(comprado_por);
alter table public.itens_compra enable row level security;
create policy itens_select on public.itens_compra for select to authenticated using(private.eh_membro(alcateia_id));
create policy itens_insert_negado on public.itens_compra for insert to authenticated with check(false);
create policy itens_update_negado on public.itens_compra for update to authenticated using(false) with check(false);
create policy itens_delete_negado on public.itens_compra for delete to authenticated using(false);
revoke all on public.itens_compra from public,anon,authenticated;
grant select on public.itens_compra to authenticated;

create function private.exigir_lista(familia uuid, lista uuid) returns public.listas_compras
language plpgsql security definer set search_path='' as $$
declare registro public.listas_compras;
begin
 -- Ordem única de locks: família, lista, item. A remoção de membro usa a mesma família.
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia);
 select * into registro from public.listas_compras where id=lista and alcateia_id=familia and deleted_at is null;
 if not found then raise exception 'lista_indisponivel' using errcode='42501'; end if;
 return registro;
end $$;

create function private.criar_lista(familia uuid, lista uuid, nome_informado text) returns public.listas_compras
language plpgsql security definer set search_path='' as $$
declare autor uuid; registro public.listas_compras; fingerprint text:=encode(extensions.digest(btrim(nome_informado),'sha256'),'hex');
begin
 perform 1 from public.alcateias where id=familia for update;
 autor:=private.exigir_membro(familia);
 if lista is null or nome_informado is null or char_length(btrim(nome_informado)) not between 1 and 80 then raise exception 'nome_lista_invalido' using errcode='22023'; end if;
 select * into registro from public.listas_compras where id=lista;
 if found then
  if registro.alcateia_id<>familia or registro.criado_por is distinct from autor or registro.criacao_hash is distinct from fingerprint then raise exception 'chave_reutilizada' using errcode='22023'; end if;
  return registro;
 end if;
 insert into public.listas_compras(id,alcateia_id,nome,criado_por,criacao_hash) values(lista,familia,btrim(nome_informado),autor,fingerprint) returning * into registro;
 return registro;
exception when unique_violation then raise exception 'nome_lista_duplicado' using errcode='23505';
end $$;

create function private.renomear_lista(familia uuid, lista uuid, nome_informado text, versao_esperada integer) returns public.listas_compras
language plpgsql security definer set search_path='' as $$
declare registro public.listas_compras:=private.exigir_lista(familia,lista);
begin
 if registro.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 if nome_informado is null or char_length(btrim(nome_informado)) not between 1 and 80 then raise exception 'nome_lista_invalido' using errcode='22023'; end if;
 update public.listas_compras set nome=btrim(nome_informado),version=version+1,updated_at=now() where id=lista returning * into registro;
 return registro;
exception when unique_violation then raise exception 'nome_lista_duplicado' using errcode='23505';
end $$;

create function private.fixar_lista(familia uuid, lista uuid, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
declare registro public.listas_compras:=private.exigir_lista(familia,lista);
begin
 if registro.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 if registro.principal then return; end if;
 update public.listas_compras set principal=false,version=version+1,updated_at=now() where alcateia_id=familia and principal and deleted_at is null;
 update public.listas_compras set principal=true,version=version+1,updated_at=now() where id=lista;
end $$;

create function private.excluir_lista(familia uuid, lista uuid, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
declare registro public.listas_compras:=private.exigir_lista(familia,lista); substituta uuid;
begin
 if registro.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 select id into substituta from public.listas_compras where alcateia_id=familia and id<>lista and deleted_at is null order by created_at,id limit 1;
 if substituta is null then raise exception 'ultima_lista' using errcode='23514'; end if;
 update public.listas_compras set deleted_at=now(),principal=false,version=version+1,updated_at=now() where id=lista;
 if registro.principal then update public.listas_compras set principal=true,version=version+1,updated_at=now() where id=substituta; end if;
 update public.itens_compra set deleted_at=now(),version=version+1,updated_at=now() where lista_id=lista and deleted_at is null;
end $$;

create function private.validar_item(nome_informado text, quantidade_informada numeric, categoria_informada text) returns void
language plpgsql set search_path='' as $$
begin
 if nome_informado is null or char_length(btrim(nome_informado)) not between 1 and 120 then raise exception 'nome_item_invalido' using errcode='22023'; end if;
 if quantidade_informada is not null and not (quantidade_informada>0 and quantidade_informada<=9999.999 and quantidade_informada=trunc(quantidade_informada,3)) then raise exception 'quantidade_invalida' using errcode='22023'; end if;
 if categoria_informada is null or categoria_informada not in ('hortifruti','acougue','limpeza','mercearia','outros') then raise exception 'categoria_invalida' using errcode='22023'; end if;
end $$;

create function private.adicionar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric, categoria_informada text) returns public.itens_compra
language plpgsql security definer set search_path='' as $$
declare registro public.itens_compra; autor uuid; fingerprint text;
begin
 perform private.exigir_lista(familia,lista);
 autor:=private.exigir_membro(familia);
 perform private.validar_item(nome_informado,quantidade_informada,categoria_informada);
 if item is null then raise exception 'entrada_invalida' using errcode='22023'; end if;
 fingerprint:=encode(extensions.digest(jsonb_build_array(lista,btrim(nome_informado),quantidade_informada,categoria_informada)::text,'sha256'),'hex');
 select * into registro from public.itens_compra where id=item;
 if found then
  if registro.alcateia_id<>familia or registro.criado_por is distinct from autor or registro.criacao_hash<>fingerprint then raise exception 'chave_reutilizada' using errcode='22023'; end if;
  return registro;
 end if;
 insert into public.itens_compra(id,alcateia_id,lista_id,nome,quantidade,categoria,criado_por,criacao_hash)
 values(item,familia,lista,btrim(nome_informado),quantidade_informada,categoria_informada,autor,fingerprint) returning * into registro;
 return registro;
end $$;

create function private.editar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric, categoria_informada text, versao_esperada integer) returns public.itens_compra
language plpgsql security definer set search_path='' as $$
declare registro public.itens_compra;
begin
 perform private.exigir_lista(familia,lista);
 perform private.validar_item(nome_informado,quantidade_informada,categoria_informada);
 update public.itens_compra set nome=btrim(nome_informado),quantidade=quantidade_informada,categoria=categoria_informada,version=version+1,updated_at=now()
 where id=item and alcateia_id=familia and lista_id=lista and deleted_at is null and version=versao_esperada returning * into registro;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
 return registro;
end $$;

create function private.marcar_item(familia uuid, lista uuid, item uuid, comprado_informado boolean, versao_esperada integer) returns public.itens_compra
language plpgsql security definer set search_path='' as $$
declare registro public.itens_compra; autor uuid;
begin
 perform private.exigir_lista(familia,lista);
 autor:=private.exigir_membro(familia);
 if comprado_informado is null then raise exception 'entrada_invalida' using errcode='22023'; end if;
 update public.itens_compra set comprado=comprado_informado,comprado_por=case when comprado_informado then autor end,
 comprado_em=case when comprado_informado then now() end,version=version+1,updated_at=now()
 where id=item and alcateia_id=familia and lista_id=lista and deleted_at is null and version=versao_esperada returning * into registro;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
 return registro;
end $$;

create function private.excluir_item(familia uuid, lista uuid, item uuid, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform private.exigir_lista(familia,lista);
 update public.itens_compra set deleted_at=now(),version=version+1,updated_at=now()
 where id=item and alcateia_id=familia and lista_id=lista and deleted_at is null and version=versao_esperada;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
end $$;

create function private.limpar_ou_restaurar_comprados(familia uuid, lista uuid, observados jsonb, restaurar boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare observado record; alterado public.itens_compra; alterados jsonb:='[]'::jsonb; total integer;
begin
 perform private.exigir_lista(familia,lista);
 if jsonb_typeof(observados) is distinct from 'array' then raise exception 'entrada_invalida' using errcode='22023'; end if;
 total:=jsonb_array_length(observados);
 if total>1000 then raise exception 'lote_excedido' using errcode='22023'; end if;
 if exists(select 1 from jsonb_to_recordset(observados) as x(id uuid,version integer) where x.id is null or x.version is null or x.version<1)
 or (select count(distinct x.id) from jsonb_to_recordset(observados) as x(id uuid,version integer))<>total then raise exception 'entrada_invalida' using errcode='22023'; end if;
 for observado in select * from jsonb_to_recordset(observados) as x(id uuid,version integer) order by x.id loop
  update public.itens_compra set deleted_at=case when restaurar then null else now() end,version=version+1,updated_at=now()
  where id=observado.id and alcateia_id=familia and lista_id=lista and version=observado.version and comprado
  and ((restaurar and deleted_at is not null) or (not restaurar and deleted_at is null)) returning * into alterado;
  if found then alterados:=alterados||jsonb_build_array(jsonb_build_object('id',alterado.id,'version',alterado.version)); end if;
 end loop;
 return jsonb_build_object('alterados',alterados,'ignorados',total-jsonb_array_length(alterados));
end $$;

create function public.criar_lista(familia uuid, lista uuid, nome_informado text) returns public.listas_compras language sql security invoker set search_path='' as $$ select private.criar_lista(familia,lista,nome_informado); $$;
revoke all on function private.criar_lista(uuid,uuid,text),public.criar_lista(uuid,uuid,text) from public,anon,authenticated;
grant execute on function private.criar_lista(uuid,uuid,text),public.criar_lista(uuid,uuid,text) to authenticated;

create function public.renomear_lista(familia uuid, lista uuid, nome_informado text, versao_esperada integer) returns public.listas_compras language sql security invoker set search_path='' as $$ select private.renomear_lista(familia,lista,nome_informado,versao_esperada); $$;
revoke all on function private.renomear_lista(uuid,uuid,text,integer),public.renomear_lista(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function private.renomear_lista(uuid,uuid,text,integer),public.renomear_lista(uuid,uuid,text,integer) to authenticated;

create function public.fixar_lista(familia uuid, lista uuid, versao_esperada integer) returns void language sql security invoker set search_path='' as $$ select private.fixar_lista(familia,lista,versao_esperada); $$;
revoke all on function private.fixar_lista(uuid,uuid,integer),public.fixar_lista(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function private.fixar_lista(uuid,uuid,integer),public.fixar_lista(uuid,uuid,integer) to authenticated;

create function public.excluir_lista(familia uuid, lista uuid, versao_esperada integer) returns void language sql security invoker set search_path='' as $$ select private.excluir_lista(familia,lista,versao_esperada); $$;
revoke all on function private.excluir_lista(uuid,uuid,integer),public.excluir_lista(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function private.excluir_lista(uuid,uuid,integer),public.excluir_lista(uuid,uuid,integer) to authenticated;

create function public.adicionar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric, categoria_informada text) returns public.itens_compra language sql security invoker set search_path='' as $$ select private.adicionar_item(familia,lista,item,nome_informado,quantidade_informada,categoria_informada); $$;
revoke all on function private.adicionar_item(uuid,uuid,uuid,text,numeric,text),public.adicionar_item(uuid,uuid,uuid,text,numeric,text) from public,anon,authenticated;
grant execute on function private.adicionar_item(uuid,uuid,uuid,text,numeric,text),public.adicionar_item(uuid,uuid,uuid,text,numeric,text) to authenticated;

create function public.editar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric, categoria_informada text, versao_esperada integer) returns public.itens_compra language sql security invoker set search_path='' as $$ select private.editar_item(familia,lista,item,nome_informado,quantidade_informada,categoria_informada,versao_esperada); $$;
revoke all on function private.editar_item(uuid,uuid,uuid,text,numeric,text,integer),public.editar_item(uuid,uuid,uuid,text,numeric,text,integer) from public,anon,authenticated;
grant execute on function private.editar_item(uuid,uuid,uuid,text,numeric,text,integer),public.editar_item(uuid,uuid,uuid,text,numeric,text,integer) to authenticated;

create function public.marcar_item(familia uuid, lista uuid, item uuid, comprado_informado boolean, versao_esperada integer) returns public.itens_compra language sql security invoker set search_path='' as $$ select private.marcar_item(familia,lista,item,comprado_informado,versao_esperada); $$;
revoke all on function private.marcar_item(uuid,uuid,uuid,boolean,integer),public.marcar_item(uuid,uuid,uuid,boolean,integer) from public,anon,authenticated;
grant execute on function private.marcar_item(uuid,uuid,uuid,boolean,integer),public.marcar_item(uuid,uuid,uuid,boolean,integer) to authenticated;

create function public.excluir_item(familia uuid, lista uuid, item uuid, versao_esperada integer) returns void language sql security invoker set search_path='' as $$ select private.excluir_item(familia,lista,item,versao_esperada); $$;
revoke all on function private.excluir_item(uuid,uuid,uuid,integer),public.excluir_item(uuid,uuid,uuid,integer) from public,anon,authenticated;
grant execute on function private.excluir_item(uuid,uuid,uuid,integer),public.excluir_item(uuid,uuid,uuid,integer) to authenticated;

create function private.limpar_comprados(familia uuid, lista uuid, observados jsonb) returns jsonb language sql security definer set search_path='' as $$ select private.limpar_ou_restaurar_comprados(familia,lista,observados,false); $$;
create function private.restaurar_comprados(familia uuid, lista uuid, observados jsonb) returns jsonb language sql security definer set search_path='' as $$ select private.limpar_ou_restaurar_comprados(familia,lista,observados,true); $$;
create function public.limpar_comprados(familia uuid, lista uuid, observados jsonb) returns jsonb language sql security invoker set search_path='' as $$ select private.limpar_comprados(familia,lista,observados); $$;
revoke all on function private.limpar_comprados(uuid,uuid,jsonb),public.limpar_comprados(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function private.limpar_comprados(uuid,uuid,jsonb),public.limpar_comprados(uuid,uuid,jsonb) to authenticated;
create function public.restaurar_comprados(familia uuid, lista uuid, observados jsonb) returns jsonb language sql security invoker set search_path='' as $$ select private.restaurar_comprados(familia,lista,observados); $$;
revoke all on function private.restaurar_comprados(uuid,uuid,jsonb),public.restaurar_comprados(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function private.restaurar_comprados(uuid,uuid,jsonb),public.restaurar_comprados(uuid,uuid,jsonb) to authenticated;
revoke all on function private.exigir_lista(uuid,uuid),private.validar_item(text,numeric,text),private.limpar_ou_restaurar_comprados(uuid,uuid,jsonb,boolean) from public,anon,authenticated;
