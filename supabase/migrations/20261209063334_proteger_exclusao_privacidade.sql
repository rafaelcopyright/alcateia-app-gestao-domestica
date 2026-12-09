create table private.pedidos_exclusao (
 usuario_id uuid not null, chave uuid not null, tipo text not null check(tipo in ('conta','alcateia')),
 alcateia_id uuid, status text not null default 'pendente' check(status in ('pendente','concluido')),
 created_at timestamptz not null default now(), concluido_em timestamptz,
 primary key(usuario_id,chave),
 check((tipo='conta' and alcateia_id is null) or (tipo='alcateia' and alcateia_id is not null))
);
create table private.tentativas_exclusao (
 usuario_id uuid primary key references auth.users(id) on delete cascade,
 janela_inicio timestamptz not null, quantidade integer not null check(quantidade between 1 and 5)
);
do $$
declare tabela text;
begin
 foreach tabela in array array['pedidos_exclusao','tentativas_exclusao'] loop
  execute format('alter table private.%I enable row level security',tabela);
  execute format('create policy %I on private.%I for select to authenticated using(false)',tabela||'_select_negado',tabela);
  execute format('create policy %I on private.%I for insert to authenticated with check(false)',tabela||'_insert_negado',tabela);
  execute format('create policy %I on private.%I for update to authenticated using(false) with check(false)',tabela||'_update_negado',tabela);
  execute format('create policy %I on private.%I for delete to authenticated using(false)',tabela||'_delete_negado',tabela);
  execute format('revoke all on private.%I from public,anon,authenticated,service_role',tabela);
 end loop;
end $$;
create index pedidos_exclusao_criacao on private.pedidos_exclusao(created_at);

create function private.exigir_sessao_exclusao(identidade uuid, sessao uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from auth.sessions s join auth.users u on u.id=s.user_id
  where s.id=sessao and s.user_id=identidade and (s.not_after is null or s.not_after>now())
  and u.deleted_at is null and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
  and (u.banned_until is null or u.banned_until<now())) then
  raise exception 'nao_autenticado' using errcode='28000';
 end if;
end $$;
create function public.consultar_exclusao(identidade uuid, chave_operacao uuid, tipo_informado text, familia uuid) returns text
language plpgsql security definer set search_path='' as $$
declare pedido private.pedidos_exclusao;
begin
 select * into pedido from private.pedidos_exclusao where usuario_id=identidade and chave=chave_operacao;
 if not found then return 'ausente'; end if;
 if pedido.tipo is distinct from tipo_informado or pedido.alcateia_id is distinct from familia then
  raise exception 'chave_reutilizada' using errcode='22023';
 end if;
 return pedido.status;
end $$;
create function public.autorizar_tentativa_exclusao(identidade uuid, sessao uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 perform private.exigir_sessao_exclusao(identidade,sessao);
 insert into private.tentativas_exclusao values(identidade,now(),1)
 on conflict(usuario_id) do update set
 janela_inicio=case when tentativas_exclusao.janela_inicio<=now()-interval '15 minutes' then now() else tentativas_exclusao.janela_inicio end,
 quantidade=case when tentativas_exclusao.janela_inicio<=now()-interval '15 minutes' then 1 else tentativas_exclusao.quantidade+1 end
 where tentativas_exclusao.janela_inicio<=now()-interval '15 minutes' or tentativas_exclusao.quantidade<5;
 return found;
end $$;
create function private.proteger_ultimo_admin_exclusao(identidade uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.membros_alcateia m where m.usuario_id=identidade and m.removido_at is null and m.papel='admin'
 and not exists(select 1 from public.membros_alcateia outro where outro.alcateia_id=m.alcateia_id
 and outro.id<>m.id and outro.removido_at is null and outro.papel='admin')) then
  raise exception 'ultimo_admin' using errcode='23514';
 end if;
end $$;
create function public.processar_exclusao(identidade uuid, sessao uuid, chave_operacao uuid,
 tipo_informado text, familia uuid, confirmacao text) returns text
language plpgsql security definer set search_path='' as $$
declare estado text; casa public.alcateias;
begin
 if chave_operacao is null or tipo_informado is null or tipo_informado not in ('conta','alcateia')
 or (tipo_informado='conta' and familia is not null) or (tipo_informado='alcateia' and familia is null) then
  raise exception 'entrada_invalida' using errcode='22023';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(identidade::text,0));
 estado:=public.consultar_exclusao(identidade,chave_operacao,tipo_informado,familia);
 if estado='concluido' then return estado; end if;
 perform private.exigir_sessao_exclusao(identidade,sessao);
 if tipo_informado='conta' then
  if confirmacao is distinct from 'EXCLUIR MINHA CONTA' then raise exception 'confirmacao_invalida' using errcode='22023'; end if;
  perform 1 from public.alcateias a where a.id in(select m.alcateia_id from public.membros_alcateia m where m.usuario_id=identidade) order by a.id for update;
  perform private.proteger_ultimo_admin_exclusao(identidade);
 else
  select * into casa from public.alcateias where id=familia for update;
  if casa.id is null or not exists(select 1 from public.membros_alcateia where alcateia_id=familia and usuario_id=identidade and removido_at is null and papel='admin') then
   raise exception 'sem_permissao' using errcode='42501';
  end if;
  if confirmacao is distinct from casa.nome then raise exception 'confirmacao_invalida' using errcode='22023'; end if;
 end if;
 insert into private.pedidos_exclusao(usuario_id,chave,tipo,alcateia_id)
 values(identidade,chave_operacao,tipo_informado,familia) on conflict(usuario_id,chave) do nothing;
 if tipo_informado='conta' then return 'pendente'; end if;
 delete from public.alcateias where id=familia;
 update private.pedidos_exclusao set status='concluido',concluido_em=now() where usuario_id=identidade and chave=chave_operacao;
 return 'concluido';
end $$;

create function private.limpar_conta_excluida() returns trigger
language plpgsql security definer set search_path='' as $$
declare vinculo public.membros_alcateia;
begin
 perform pg_advisory_xact_lock(hashtextextended(old.id::text,0));
 perform 1 from public.alcateias a where a.id in(select m.alcateia_id from public.membros_alcateia m where m.usuario_id=old.id) order by a.id for update;
 perform private.proteger_ultimo_admin_exclusao(old.id);
 for vinculo in select * from public.membros_alcateia where usuario_id=old.id order by alcateia_id,id loop
  update public.listas_compras set criado_por=null,version=version+1,updated_at=now() where criado_por=vinculo.id;
  update public.itens_compra set
   criado_por=case when criado_por=vinculo.id then null else criado_por end,
   comprado_por=case when comprado_por=vinculo.id then null else comprado_por end,
   version=version+1,updated_at=now() where criado_por=vinculo.id or comprado_por=vinculo.id;
  update public.lembretes set criado_por=case when criado_por=vinculo.id then null else criado_por end,
   version=version+1,updated_at=now() where criado_por=vinculo.id or id in
   (select lembrete_id from public.versoes_lembrete where responsavel_id=vinculo.id);
  update public.versoes_lembrete set responsavel_id=null,version=version+1,updated_at=now() where responsavel_id=vinculo.id;
  update public.conclusoes_lembrete set
   concluido_por=case when concluido_por=vinculo.id then null else concluido_por end,
   snapshot=case when snapshot->>'responsavel_id'=vinculo.id::text then jsonb_set(snapshot,'{responsavel_id}','null') else snapshot end,
   version=version+1,updated_at=now() where concluido_por=vinculo.id or snapshot->>'responsavel_id'=vinculo.id::text;
  update public.transacoes set autor_id=null,version=version+1,updated_at=now() where autor_id=vinculo.id;
  update public.orcamentos_mensais set
   criado_por=case when criado_por=vinculo.id then null else criado_por end,
   alterado_por=case when alterado_por=vinculo.id then null else alterado_por end,
   version=version+1,updated_at=now() where criado_por=vinculo.id or alterado_por=vinculo.id;
  -- UPDATE permite aos membros restantes revalidar; DELETE físico não é publicado.
  update public.membros_alcateia set usuario_id=null,apelido='Ex-membro',removido_at=coalesce(removido_at,now()),version=version+1,updated_at=now() where id=vinculo.id;
  delete from public.membros_alcateia where id=vinculo.id;
 end loop;
 delete from private.convites where criado_por=old.id;
 update public.alcateias set criador_id=null,version=version+1,updated_at=now() where criador_id=old.id;
 update private.pedidos_exclusao set status='concluido',concluido_em=now() where usuario_id=old.id and tipo='conta' and status='pendente';
 return old;
end $$;
create trigger limpar_conta_antes_exclusao before delete on auth.users for each row execute function private.limpar_conta_excluida();

revoke all on function private.exigir_sessao_exclusao(uuid,uuid),private.proteger_ultimo_admin_exclusao(uuid),
 private.limpar_conta_excluida() from public,anon,authenticated,service_role;
revoke all on function public.consultar_exclusao(uuid,uuid,text,uuid),public.autorizar_tentativa_exclusao(uuid,uuid),
 public.processar_exclusao(uuid,uuid,uuid,text,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.consultar_exclusao(uuid,uuid,text,uuid),public.autorizar_tentativa_exclusao(uuid,uuid),
 public.processar_exclusao(uuid,uuid,uuid,text,uuid,text) to service_role;

create extension if not exists pg_cron with schema pg_catalog;
create function private.purgar_dados_excluidos() returns void
language plpgsql security definer set search_path='' as $$
declare limite timestamptz:=now()-interval '29 days';
begin
 delete from public.itens_compra where deleted_at<limite;
 delete from public.listas_compras where deleted_at<limite;
 delete from public.transacoes where deleted_at<limite;
 delete from public.conclusoes_lembrete where deleted_at<limite;
 delete from public.versoes_lembrete where lembrete_id in(select id from public.lembretes where deleted_at<limite);
 delete from public.lembretes l where l.deleted_at<limite and not exists(select 1 from public.conclusoes_lembrete c where c.lembrete_id=l.id);
 delete from private.pedidos_exclusao where created_at<limite;
 delete from private.tentativas_exclusao where janela_inicio<limite;
 delete from private.tentativas_convite where janela_inicio<limite;
 delete from private.convites where expira_em<limite or revogado_em<limite or consumido_em<limite;
 delete from cron.job_run_details where jobid in(select jobid from cron.job where jobname='alcateia-purga-privacidade') and end_time<limite;
end $$;
revoke all on function private.purgar_dados_excluidos() from public,anon,authenticated,service_role;
select cron.schedule('alcateia-purga-privacidade','17 * * * *','select private.purgar_dados_excluidos()');
