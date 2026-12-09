create extension if not exists pgcrypto with schema extensions;
create table public.listas_compras (
 id uuid primary key default gen_random_uuid(), alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 nome text not null check(char_length(btrim(nome)) between 1 and 80),
 nome_normalizado text generated always as (lower(btrim(nome))) stored,
 principal boolean not null default false, deleted_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version integer not null default 1 check(version>0), unique(id,alcateia_id)
);
create unique index listas_nome_ativo on public.listas_compras(alcateia_id,nome_normalizado) where deleted_at is null;
create unique index listas_principal on public.listas_compras(alcateia_id) where principal and deleted_at is null;
create table private.convites (
 id uuid primary key default gen_random_uuid(), alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 codigo_hash text not null unique, criado_por uuid references auth.users(id) on delete set null,
 expira_em timestamptz not null default now()+interval '7 days',
 consumido_em timestamptz, revogado_em timestamptz, created_at timestamptz not null default now()
);
create index convites_familia on private.convites(alcateia_id);
create table private.tentativas_convite (
 usuario_id uuid primary key references auth.users(id) on delete cascade,
 janela_inicio timestamptz not null, quantidade integer not null check(quantidade between 1 and 5)
);
create table private.operacoes_onboarding (
 usuario_id uuid not null references auth.users(id) on delete cascade,
 operacao text not null check(operacao in ('criar','entrar')), chave uuid not null, payload_hash text not null,
 alcateia_id uuid not null references public.alcateias(id) on delete cascade,
 vinculo_id uuid not null references public.membros_alcateia(id) on delete cascade,
 created_at timestamptz not null default now(), primary key(usuario_id,operacao,chave)
);
alter table public.listas_compras enable row level security;
create policy listas_select on public.listas_compras for select to authenticated using(private.eh_membro(alcateia_id));
create policy listas_insert_negado on public.listas_compras for insert to authenticated with check(false);
create policy listas_update_negado on public.listas_compras for update to authenticated using(false) with check(false);
create policy listas_delete_negado on public.listas_compras for delete to authenticated using(false);
revoke all on public.listas_compras from public,anon,authenticated;
grant select on public.listas_compras to authenticated;
do $$
declare tabela text;
begin
 foreach tabela in array array['convites','tentativas_convite','operacoes_onboarding'] loop
  execute format('alter table private.%I enable row level security',tabela);
  execute format('create policy %I on private.%I for select to authenticated using(false)',tabela||'_select_negado',tabela);
  execute format('create policy %I on private.%I for insert to authenticated with check(false)',tabela||'_insert_negado',tabela);
  execute format('create policy %I on private.%I for update to authenticated using(false) with check(false)',tabela||'_update_negado',tabela);
  execute format('create policy %I on private.%I for delete to authenticated using(false)',tabela||'_delete_negado',tabela);
  execute format('revoke all on private.%I from public,anon,authenticated',tabela);
 end loop;
end $$;

create function private.emitir_convite(familia uuid, autor uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare alfabeto constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
 aleatorio bytea := extensions.gen_random_bytes(10); codigo text := ''; identificador uuid; indice integer;
begin
 for indice in 0..9 loop codigo := codigo || substr(alfabeto,1+get_byte(aleatorio,indice)%32,1); end loop;
 insert into private.convites(alcateia_id,codigo_hash,criado_por)
 values(familia,encode(extensions.digest(codigo,'sha256'),'hex'),autor) returning id into identificador;
 return jsonb_build_object('id',identificador,'codigo','ALC-'||substr(codigo,1,5)||'-'||substr(codigo,6,5),
 'expira_em',now()+interval '7 days');
end $$;
create function private.recuperar_operacao(identidade uuid, tipo text, chave_operacao uuid, fingerprint text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare registro private.operacoes_onboarding;
begin
 select * into registro from private.operacoes_onboarding where usuario_id=identidade and operacao=tipo and chave=chave_operacao;
 if not found then return null; end if;
 if registro.payload_hash <> fingerprint then return jsonb_build_object('ok',false,'erro','chave_reutilizada'); end if;
 if not exists(select 1 from public.membros_alcateia m join public.alcateias a on a.id=m.alcateia_id
 where m.id=registro.vinculo_id and m.usuario_id=identidade and m.removido_at is null and a.status='ativa') then
 return jsonb_build_object('ok',false,'erro','vinculo_encerrado'); end if;
 return jsonb_build_object('ok',true,'alcateia_id',registro.alcateia_id,'convite_precisa_regenerar',tipo='criar');
end $$;
create function private.criar_alcateia(nome_informado text, apelido_informado text, chave_operacao uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare identidade uuid := private.exigir_usuario(); resultado jsonb; vinculo uuid; convite jsonb;
 fingerprint text := encode(extensions.digest(jsonb_build_array(btrim(nome_informado),btrim(apelido_informado))::text,'sha256'),'hex');
begin
 if chave_operacao is null or nome_informado is null or char_length(btrim(nome_informado)) not between 2 and 80 then
 return jsonb_build_object('ok',false,'erro','nome_invalido'); end if;
 perform pg_advisory_xact_lock(hashtextextended(identidade::text,0));
 resultado := private.recuperar_operacao(identidade,'criar',chave_operacao,fingerprint);
 if resultado is not null then return resultado; end if;
 if exists(select 1 from public.membros_alcateia where usuario_id=identidade and removido_at is null) then
 return jsonb_build_object('ok',false,'erro','ja_possui_alcateia'); end if;
 perform private.salvar_perfil(apelido_informado);
 insert into public.alcateias(id,nome,criador_id) values(chave_operacao,btrim(nome_informado),identidade);
 insert into public.membros_alcateia(alcateia_id,usuario_id,apelido,papel)
 values(chave_operacao,identidade,btrim(apelido_informado),'admin') returning id into vinculo;
 insert into public.listas_compras(alcateia_id,nome,principal) values(chave_operacao,'Mercado',true);
 convite := private.emitir_convite(chave_operacao,identidade);
 insert into private.operacoes_onboarding(usuario_id,operacao,chave,payload_hash,alcateia_id,vinculo_id)
 values(identidade,'criar',chave_operacao,fingerprint,chave_operacao,vinculo);
 return jsonb_build_object('ok',true,'alcateia_id',chave_operacao,'convite',convite);
end $$;
create function private.entrar_com_convite(codigo_informado text, apelido_informado text, chave_operacao uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare identidade uuid := private.exigir_usuario(); codigo text := regexp_replace(upper(coalesce(codigo_informado,'')),'[^A-Z0-9]','','g');
 fingerprint text; resultado jsonb; tentativa private.tentativas_convite; convite private.convites; vinculo uuid;
begin
 if left(codigo,3)='ALC' and length(codigo)=13 then codigo:=substr(codigo,4); end if;
 if chave_operacao is null then return jsonb_build_object('ok',false,'erro','entrada_invalida'); end if;
 fingerprint:=encode(extensions.digest(jsonb_build_array(codigo,btrim(apelido_informado))::text,'sha256'),'hex');
 perform pg_advisory_xact_lock(hashtextextended(identidade::text,0));
 resultado:=private.recuperar_operacao(identidade,'entrar',chave_operacao,fingerprint);
 if resultado is not null then return resultado; end if;
 insert into private.tentativas_convite values(identidade,now(),1)
 on conflict(usuario_id) do update set
 janela_inicio=case when tentativas_convite.janela_inicio<=now()-interval '15 minutes' then now() else tentativas_convite.janela_inicio end,
 quantidade=case when tentativas_convite.janela_inicio<=now()-interval '15 minutes' then 1 else least(5,tentativas_convite.quantidade+1) end
 where tentativas_convite.janela_inicio<=now()-interval '15 minutes' or tentativas_convite.quantidade<5
 returning * into tentativa;
 if tentativa.usuario_id is null then
 select * into tentativa from private.tentativas_convite where usuario_id=identidade;
 return jsonb_build_object('ok',false,'erro','limite_de_tentativas','tentar_novamente_em',tentativa.janela_inicio+interval '15 minutes'); end if;
 if exists(select 1 from public.membros_alcateia where usuario_id=identidade and removido_at is null) then
 return jsonb_build_object('ok',false,'erro','ja_possui_alcateia'); end if;
 if apelido_informado is null or char_length(btrim(apelido_informado)) not between 2 and 60 then
 return jsonb_build_object('ok',false,'erro','apelido_invalido'); end if;
 select * into convite from private.convites where codigo_hash=encode(extensions.digest(codigo,'sha256'),'hex');
 if not found then return jsonb_build_object('ok',false,'erro','convite_indisponivel'); end if;
 perform 1 from public.alcateias where id=convite.alcateia_id for update;
 select * into convite from private.convites where id=convite.id for update;
 if convite.expira_em<=now() or convite.consumido_em is not null or convite.revogado_em is not null
 or not exists(select 1 from public.alcateias where id=convite.alcateia_id and status='ativa')
 or (select count(*) from public.membros_alcateia where alcateia_id=convite.alcateia_id and removido_at is null)>=5 then
 return jsonb_build_object('ok',false,'erro','convite_indisponivel'); end if;
 perform private.salvar_perfil(apelido_informado);
 insert into public.membros_alcateia(alcateia_id,usuario_id,apelido) values(convite.alcateia_id,identidade,btrim(apelido_informado)) returning id into vinculo;
 update private.convites set consumido_em=now() where id=convite.id;
 insert into private.operacoes_onboarding values(identidade,'entrar',chave_operacao,fingerprint,convite.alcateia_id,vinculo,now());
 return jsonb_build_object('ok',true,'alcateia_id',convite.alcateia_id);
end $$;
create function private.gerar_convite(familia uuid, convite_anterior uuid default null) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia,true);
 if (select count(*) from public.membros_alcateia where alcateia_id=familia and removido_at is null)>=5 then
 return jsonb_build_object('ok',false,'erro','alcateia_lotada'); end if;
 if convite_anterior is not null then
 update private.convites set revogado_em=now() where id=convite_anterior and alcateia_id=familia and consumido_em is null;
 else
 -- Regenerar após perda da resposta revoga convites ativos do mesmo emissor.
 update private.convites set revogado_em=now() where alcateia_id=familia and criado_por=auth.uid() and consumido_em is null and revogado_em is null;
 end if;
 return jsonb_build_object('ok',true,'convite',private.emitir_convite(familia,auth.uid()));
end $$;
create function private.revogar_convite(familia uuid, convite_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia,true);
 update private.convites set revogado_em=now() where id=convite_id and alcateia_id=familia;
end $$;
create function private.alterar_papel(familia uuid, membro_id uuid, novo_papel text, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
declare alvo public.membros_alcateia;
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia,true);
 if novo_papel is null or novo_papel not in ('admin','membro') then raise exception 'papel_invalido' using errcode='22023'; end if;
 select * into alvo from public.membros_alcateia where id=membro_id and alcateia_id=familia and removido_at is null;
 if alvo.id is null then raise exception 'sem_permissao' using errcode='42501'; end if;
 if alvo.version is distinct from versao_esperada then raise exception 'conflito' using errcode='40001'; end if;
 if alvo.papel='admin' and novo_papel='membro' and (select count(*) from public.membros_alcateia where alcateia_id=familia and removido_at is null and papel='admin')<=1 then
 raise exception 'ultimo_admin' using errcode='23514'; end if;
 update public.membros_alcateia set papel=novo_papel,version=version+1,updated_at=now() where id=membro_id;
end $$;
create function private.remover_membro(familia uuid, membro_id uuid, versao_esperada integer) returns void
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
end $$;
create function private.configurar_alcateia(familia uuid, nome_informado text, fuso_informado text, versao_esperada integer) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.alcateias where id=familia for update;
 perform private.exigir_membro(familia,true);
 if nome_informado is null or char_length(btrim(nome_informado)) not between 2 and 80
 or not exists(select 1 from pg_timezone_names where name=fuso_informado) then raise exception 'entrada_invalida' using errcode='22023'; end if;
 update public.alcateias set nome=btrim(nome_informado),fuso=fuso_informado,version=version+1,updated_at=now() where id=familia and version=versao_esperada;
 if not found then raise exception 'conflito' using errcode='40001'; end if;
end $$;

create function public.criar_alcateia(nome_informado text, apelido_informado text, chave_operacao uuid) returns jsonb language sql security invoker set search_path='' as $$ select private.criar_alcateia(nome_informado,apelido_informado,chave_operacao); $$;
revoke all on function private.criar_alcateia(text,text,uuid), public.criar_alcateia(text,text,uuid) from public,anon,authenticated;
grant execute on function private.criar_alcateia(text,text,uuid), public.criar_alcateia(text,text,uuid) to authenticated;

create function public.entrar_com_convite(codigo_informado text, apelido_informado text, chave_operacao uuid) returns jsonb language sql security invoker set search_path='' as $$ select private.entrar_com_convite(codigo_informado,apelido_informado,chave_operacao); $$;
revoke all on function private.entrar_com_convite(text,text,uuid), public.entrar_com_convite(text,text,uuid) from public,anon,authenticated;
grant execute on function private.entrar_com_convite(text,text,uuid), public.entrar_com_convite(text,text,uuid) to authenticated;

create function public.gerar_convite(familia uuid, convite_anterior uuid default null) returns jsonb language sql security invoker set search_path='' as $$ select private.gerar_convite(familia,convite_anterior); $$;
revoke all on function private.gerar_convite(uuid,uuid), public.gerar_convite(uuid,uuid) from public,anon,authenticated;
grant execute on function private.gerar_convite(uuid,uuid), public.gerar_convite(uuid,uuid) to authenticated;

create function public.revogar_convite(familia uuid, convite_id uuid) returns void language sql security invoker set search_path='' as $$ select private.revogar_convite(familia,convite_id); $$;
revoke all on function private.revogar_convite(uuid,uuid), public.revogar_convite(uuid,uuid) from public,anon,authenticated;
grant execute on function private.revogar_convite(uuid,uuid), public.revogar_convite(uuid,uuid) to authenticated;

create function public.alterar_papel(familia uuid, membro_id uuid, novo_papel text, versao_esperada integer) returns void language sql security invoker set search_path='' as $$ select private.alterar_papel(familia,membro_id,novo_papel,versao_esperada); $$;
revoke all on function private.alterar_papel(uuid,uuid,text,integer), public.alterar_papel(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function private.alterar_papel(uuid,uuid,text,integer), public.alterar_papel(uuid,uuid,text,integer) to authenticated;

create function public.remover_membro(familia uuid, membro_id uuid, versao_esperada integer) returns void language sql security invoker set search_path='' as $$ select private.remover_membro(familia,membro_id,versao_esperada); $$;
revoke all on function private.remover_membro(uuid,uuid,integer), public.remover_membro(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function private.remover_membro(uuid,uuid,integer), public.remover_membro(uuid,uuid,integer) to authenticated;

create function public.configurar_alcateia(familia uuid, nome_informado text, fuso_informado text, versao_esperada integer) returns void language sql security invoker set search_path='' as $$ select private.configurar_alcateia(familia,nome_informado,fuso_informado,versao_esperada); $$;
revoke all on function private.configurar_alcateia(uuid,text,text,integer), public.configurar_alcateia(uuid,text,text,integer) from public,anon,authenticated;
grant execute on function private.configurar_alcateia(uuid,text,text,integer), public.configurar_alcateia(uuid,text,text,integer) to authenticated;

revoke all on function private.emitir_convite(uuid,uuid),private.recuperar_operacao(uuid,text,uuid,text) from public,anon,authenticated;
