-- A consulta não reserva vaga. A entrada revalida o convite sob bloqueio.
create function private.validar_convite(codigo_informado text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 identidade uuid := private.exigir_usuario();
 codigo text := regexp_replace(upper(coalesce(codigo_informado,'')),'[^A-Z0-9]','','g');
 disponivel boolean;
begin
 if left(codigo,3)='ALC' and length(codigo)=13 then codigo:=substr(codigo,4); end if;
 perform pg_advisory_xact_lock(hashtextextended(identidade::text,0));
 insert into private.tentativas_convite values(identidade,now(),1)
 on conflict(usuario_id) do update set
 janela_inicio=case when tentativas_convite.janela_inicio<=now()-interval '15 minutes' then now() else tentativas_convite.janela_inicio end,
 quantidade=case when tentativas_convite.janela_inicio<=now()-interval '15 minutes' then 1 else tentativas_convite.quantidade+1 end
 where tentativas_convite.janela_inicio<=now()-interval '15 minutes' or tentativas_convite.quantidade<5;
 if not found then return jsonb_build_object('ok',false,'erro','limite_de_tentativas'); end if;
 select exists(
   select 1 from private.convites c join public.alcateias a on a.id=c.alcateia_id
   where c.codigo_hash=encode(extensions.digest(codigo,'sha256'),'hex')
   and c.consumido_em is null and c.revogado_em is null and c.expira_em>now() and a.status='ativa'
   and not exists(select 1 from public.membros_alcateia m where m.alcateia_id=a.id and m.usuario_id=identidade and m.removido_at is null)
   and (select count(*) from public.membros_alcateia m where m.alcateia_id=a.id and m.removido_at is null)<5
 ) into disponivel;
 return jsonb_build_object('ok',true,'disponivel',disponivel);
end $$;
create function public.validar_convite(codigo_informado text) returns jsonb
language sql security invoker set search_path='' as $$ select private.validar_convite(codigo_informado) $$;
revoke all on function private.validar_convite(text), public.validar_convite(text) from public, anon, authenticated;
grant execute on function private.validar_convite(text), public.validar_convite(text) to authenticated;
