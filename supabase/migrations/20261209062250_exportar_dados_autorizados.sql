create function public.exportar_dados() returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare identidade uuid := auth.uid(); familia uuid;
begin
 if identidade is null then raise exception 'nao_autenticado' using errcode='28000'; end if;
 select m.alcateia_id into familia from public.membros_alcateia m
 where m.usuario_id=identidade and m.removido_at is null;
 return jsonb_build_object(
  'formato',1,'exportado_em',statement_timestamp(),
  'conta',jsonb_build_object('usuario_id',identidade,'perfil',(select to_jsonb(p) from public.perfis p where p.usuario_id=identidade)),
  'alcateia',(select to_jsonb(a)-'criador_id' from public.alcateias a where a.id=familia),
  'membros',coalesce((select jsonb_agg((to_jsonb(m)-'usuario_id') || jsonb_build_object('apelido',case when m.removido_at is null then m.apelido else 'Ex-membro' end) order by m.id) from public.membros_alcateia m where m.alcateia_id=familia),'[]'::jsonb),
  'listas_compras',coalesce((select jsonb_agg(to_jsonb(l)-'criacao_hash'-'nome_normalizado' order by l.id) from public.listas_compras l where l.alcateia_id=familia),'[]'::jsonb),
  'itens_compra',coalesce((select jsonb_agg(to_jsonb(i)-'criacao_hash' order by i.id) from public.itens_compra i where i.alcateia_id=familia),'[]'::jsonb),
  'lembretes',coalesce((select jsonb_agg(to_jsonb(l)-'criacao_hash' order by l.id) from public.lembretes l where l.alcateia_id=familia),'[]'::jsonb),
  'versoes_lembrete',coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from public.versoes_lembrete v where v.alcateia_id=familia),'[]'::jsonb),
  'conclusoes_lembrete',coalesce((select jsonb_agg(to_jsonb(c) order by c.id) from public.conclusoes_lembrete c where c.alcateia_id=familia),'[]'::jsonb),
  'transacoes',coalesce((select jsonb_agg(to_jsonb(t)-'criacao_hash' order by t.id) from public.transacoes t where t.alcateia_id=familia),'[]'::jsonb),
  'orcamentos_mensais',coalesce((select jsonb_agg(to_jsonb(o) order by o.id) from public.orcamentos_mensais o where o.alcateia_id=familia),'[]'::jsonb)
 );
end $$;
revoke all on function public.exportar_dados() from public,anon,authenticated;
grant execute on function public.exportar_dados() to authenticated;
comment on function public.exportar_dados() is 'Snapshot STABLE autorizado por RLS, sem parâmetros de usuário ou tenant e sem credenciais/convites.';
