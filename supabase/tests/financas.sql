begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
select ('a1000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'financas-'||n||'@example.test',now(),'{}'::jsonb from generate_series(1,3)n;
set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
select public.criar_alcateia('Finanças A','Admin A','a2000000-0000-4000-8000-000000000001');
select set_config('teste.autor',(select id::text from public.membros_alcateia where usuario_id=auth.uid()),true);
select set_config('teste.convite',(public.gerar_convite('a2000000-0000-4000-8000-000000000001')->'convite'->>'codigo'),true);
do $$
declare familia uuid:='a2000000-0000-4000-8000-000000000001'; lancamento uuid:='a3000000-0000-4000-8000-000000000001'; valor numeric; registro public.transacoes; orcamento public.orcamentos_mensais;
begin
 registro:=public.criar_transacao(familia,lancamento,'despesa',10,' Mercado ','mercado','2026-12-09','pendente');
 if registro.autor_id<>current_setting('teste.autor')::uuid or registro.descricao<>'Mercado' then raise exception 'FALHA autoria/trim'; end if;
 registro:=public.criar_transacao(familia,lancamento,'despesa',10.0,'Mercado','mercado','2026-12-09','pendente');
 if registro.version<>1 or (select count(*) from public.transacoes)<>1 then raise exception 'FALHA idempotência'; end if;
 begin perform public.criar_transacao(familia,lancamento,'despesa',20,'Mercado','mercado','2026-12-09','pendente'); raise exception 'FALHA reuso chave'; exception when invalid_parameter_value then null; end;
 foreach valor in array array[0,-1,0.1,1.5,100000000000,'NaN'::numeric,'Infinity'::numeric] loop
  begin perform public.criar_transacao(familia,gen_random_uuid(),'receita',valor,'Inválido','outros','2026-12-09','pago'); raise exception 'FALHA valor inválido %',valor; exception when invalid_parameter_value then null; end;
 end loop;
 perform public.criar_transacao(familia,'a3000000-0000-4000-8000-000000000002','receita',99999999999,'Limite','outros','9999-12-31','pago');
 begin perform public.editar_transacao(familia,lancamento,1,'receita',20,'Alterada','outra','2026-12-09','pago'); raise exception 'FALHA categoria'; exception when invalid_parameter_value then null; end;
 orcamento:=public.definir_orcamento(familia,'2026-12-01',0,10000);
 if orcamento.version<>1 then raise exception 'FALHA criação orçamento'; end if;
 orcamento:=public.definir_orcamento(familia,'2026-12-01',0,10000);
 if orcamento.version<>1 then raise exception 'FALHA retry orçamento'; end if;
 begin perform public.definir_orcamento(familia,'2026-12-01',0,20000); raise exception 'FALHA CAS orçamento'; exception when serialization_failure then null; end;
 begin perform public.definir_orcamento(familia,'2026-12-02',0,20000); raise exception 'FALHA mês orçamento'; exception when invalid_parameter_value then null; end;
 begin perform public.definir_orcamento(familia,'2026-12-01',1,0); raise exception 'FALHA limite zero'; exception when invalid_parameter_value then null; end;
 begin perform public.definir_orcamento(familia,'2026-12-01',1,1.5); raise exception 'FALHA limite fracionário'; exception when invalid_parameter_value then null; end;
 orcamento:=public.definir_orcamento(familia,'2026-12-01',1);
 if orcamento.limite_centavos is not null or orcamento.version<>2 then raise exception 'FALHA remover limite'; end if;
 orcamento:=public.definir_orcamento(familia,'2026-12-01',1);
 if orcamento.version<>2 then raise exception 'FALHA retry remoção limite'; end if;
 orcamento:=public.definir_orcamento(familia,'2026-12-01',2,20000);
 if orcamento.version<>3 or (select count(*) from public.orcamentos_mensais)<>1 then raise exception 'FALHA reativar limite'; end if;
 begin insert into public.transacoes(id,alcateia_id,tipo,valor_centavos,descricao,categoria,data,status,criacao_hash) values(gen_random_uuid(),familia,'receita',1,'Bypass','outros','2026-12-09','pago','hash'); raise exception 'FALHA DML INSERT'; exception when insufficient_privilege then null; end;
 begin update public.transacoes set autor_id=null; raise exception 'FALHA autoria DML'; exception when insufficient_privilege then null; end;
 begin delete from public.orcamentos_mensais; raise exception 'FALHA DML DELETE'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000002',true);
select public.entrar_com_convite(current_setting('teste.convite'),'Membro A',gen_random_uuid());
do $$
declare registro public.transacoes;
begin
 registro:=public.editar_transacao('a2000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001',1,'despesa',20,'Alteração do membro','contas','2027-01-01','pago');
 if registro.autor_id<>current_setting('teste.autor')::uuid or registro.version<>2 then raise exception 'FALHA autor imutável'; end if;
 begin perform public.marcar_transacao('a2000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001',1,'pendente'); raise exception 'FALHA CAS lançamento'; exception when serialization_failure then null; end;
 begin perform public.definir_orcamento('a2000000-0000-4000-8000-000000000001','2026-12-01',3,30000); raise exception 'FALHA orçamento membro'; exception when insufficient_privilege then null; end;
 perform public.excluir_transacao('a2000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001',2);
 if not exists(select 1 from public.transacoes where id='a3000000-0000-4000-8000-000000000001' and deleted_at is not null and version=3) then raise exception 'FALHA exclusão lógica'; end if;
end $$;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
do $$ declare registro public.transacoes; begin
 registro:=public.criar_transacao('a2000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','despesa',10,'Mercado','mercado','2026-12-09','pendente');
 if registro.deleted_at is null then raise exception 'FALHA retry ressuscitou registro'; end if;
end $$;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000003',true);
select public.criar_alcateia('Finanças B','Admin B','a2000000-0000-4000-8000-000000000003');
do $$ begin
 if exists(select 1 from public.transacoes) or exists(select 1 from public.orcamentos_mensais) then raise exception 'FALHA RLS A/B'; end if;
 begin perform public.marcar_transacao('a2000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000002',1,'pendente'); raise exception 'FALHA RPC cruzada'; exception when insufficient_privilege then null; end;
end $$;
reset role;
do $$ begin
 begin update public.transacoes set autor_id=(select id from public.membros_alcateia where usuario_id='a1000000-0000-4000-8000-000000000003') where id='a3000000-0000-4000-8000-000000000002'; raise exception 'FALHA FK autor'; exception when foreign_key_violation then null; end;
 begin insert into public.orcamentos_mensais(alcateia_id,mes,limite_centavos) values('a2000000-0000-4000-8000-000000000001','2026-12-01',500); raise exception 'FALHA orçamento duplicado'; exception when unique_violation then null; end;
 if (select count(*) from pg_policies where schemaname='public' and tablename in ('transacoes','orcamentos_mensais'))<>8 then raise exception 'FALHA políticas'; end if;
end $$;
set local role anon;
do $$ begin
 begin perform count(*) from public.transacoes; raise exception 'FALHA anon'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'T18: limites, autoria, idempotência, CAS, mês, orçamento admin, RLS/FK e exclusão aprovados' as resultado;
rollback;
