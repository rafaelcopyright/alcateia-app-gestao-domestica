begin;
do $$
declare
 admin_id uuid := gen_random_uuid();
 pessoa_id uuid := gen_random_uuid();
 familia uuid := gen_random_uuid();
 codigo text;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
 select id,id::text||'@example.test',now(),'{}'::jsonb from unnest(array[admin_id,pessoa_id]) id;
 perform set_config('request.jwt.claim.sub',admin_id::text,true);
 codigo:=public.criar_alcateia('Família','Admin',familia)#>>'{convite,codigo}';
 if public.validar_convite(codigo) is distinct from '{"ok":true,"disponivel":false}'::jsonb then raise exception 'mesma família'; end if;
 perform set_config('request.jwt.claim.sub',pessoa_id::text,true);
 if public.validar_convite(lower(codigo)) is distinct from '{"ok":true,"disponivel":true}'::jsonb then raise exception 'válido'; end if;
 if public.validar_convite('ALC-00000-00000') is distinct from '{"ok":true,"disponivel":false}'::jsonb then raise exception 'inválido'; end if;
 update private.convites set expira_em=now()-interval '1 second' where alcateia_id=familia and consumido_em is null;
 if not found or public.validar_convite(codigo) is distinct from '{"ok":true,"disponivel":false}'::jsonb then raise exception 'expirado'; end if;
 perform public.validar_convite(codigo);
 perform public.validar_convite(codigo);
 if public.validar_convite(codigo)->>'erro' is distinct from 'limite_de_tentativas' then raise exception 'limite'; end if;
 if has_function_privilege('anon','public.validar_convite(text)','EXECUTE') then raise exception 'anônimo'; end if;
end $$;
rollback;
