create or replace function private.configurar_alcateia(familia uuid, nome_informado text, fuso_informado text, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia,true);
 if nome_informado is null or char_length(btrim(nome_informado)) not between 2 and 80
 or fuso_informado ~ '^(posix/|right/|Factory$)'
 or not exists(select 1 from pg_timezone_names where name=fuso_informado) then raise exception 'entrada_invalida' using errcode='22023'; end if;
 update public.alcateias set nome=btrim(nome_informado),fuso=fuso_informado,version=version+1,updated_at=now() where id=familia and version=versao_esperada;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
end $$;

alter table public.alcateias add constraint alcateias_fuso_compativel check (fuso !~ '^(posix/|right/|Factory$)');
alter table public.versoes_lembrete add constraint versoes_fuso_compativel check (fuso !~ '^(posix/|right/|Factory$)');
