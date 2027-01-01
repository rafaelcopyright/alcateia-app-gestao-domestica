-- Apenas a função de servidor, após reautenticação, pode iniciar a troca.
create function public.trocar_casa_individual(identidade uuid, familia uuid, chave_operacao uuid,
 sessao uuid, confirmacao text, codigo text) returns text
language plpgsql security definer set search_path='' as $$
declare nome_membro text; resultado jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended(identidade::text,0));
 perform private.exigir_sessao_exclusao(identidade,sessao);
 if public.consultar_exclusao(identidade,chave_operacao,'alcateia',familia)='concluido' then return 'concluido'; end if;
 perform 1 from public.alcateias where id=familia and status='ativa' for update;
 select apelido into nome_membro from public.membros_alcateia
 where alcateia_id=familia and usuario_id=identidade and removido_at is null and papel='admin' for update;
 if not found then raise exception 'sem_permissao'; end if;
 perform 1 from public.listas_compras where alcateia_id=familia for update;
 if (select count(*) from public.membros_alcateia where alcateia_id=familia)<>1
 or exists(select 1 from public.listas_compras where alcateia_id=familia and (not principal or version<>1))
 or exists(select 1 from public.itens_compra where alcateia_id=familia)
 or exists(select 1 from public.lembretes where alcateia_id=familia)
 or exists(select 1 from public.transacoes where alcateia_id=familia)
 or exists(select 1 from public.orcamentos_mensais where alcateia_id=familia)
 then raise exception 'casa_nao_vazia'; end if;

 -- Qualquer falha de entrada desfaz também a exclusão e seu recibo.
 perform public.processar_exclusao(identidade,sessao,chave_operacao,'alcateia',familia,confirmacao);
 perform set_config('request.jwt.claim.sub',identidade::text,true);
 resultado:=private.entrar_com_convite(codigo,nome_membro,gen_random_uuid());
 if resultado->>'ok' is distinct from 'true' then
   raise exception '%',coalesce(resultado->>'erro','convite_indisponivel');
 end if;
 return 'concluido';
end $$;
revoke all on function public.trocar_casa_individual(uuid,uuid,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.trocar_casa_individual(uuid,uuid,uuid,uuid,text,text) to service_role;
