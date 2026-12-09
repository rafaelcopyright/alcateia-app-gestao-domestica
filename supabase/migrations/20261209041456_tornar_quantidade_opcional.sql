-- Defaults permitem omitir quantidade no contrato gerado, sem converter ausência em zero.
create or replace function private.adicionar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric default null, categoria_informada text default 'outros') returns public.itens_compra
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

create or replace function private.editar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric default null, categoria_informada text default 'outros', versao_esperada integer default null) returns public.itens_compra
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

create or replace function public.adicionar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric default null, categoria_informada text default 'outros') returns public.itens_compra language sql security invoker set search_path='' as $$ select private.adicionar_item(familia,lista,item,nome_informado,quantidade_informada,categoria_informada); $$;

create or replace function public.editar_item(familia uuid, lista uuid, item uuid, nome_informado text, quantidade_informada numeric default null, categoria_informada text default 'outros', versao_esperada integer default null) returns public.itens_compra language sql security invoker set search_path='' as $$ select private.editar_item(familia,lista,item,nome_informado,quantidade_informada,categoria_informada,versao_esperada); $$;
