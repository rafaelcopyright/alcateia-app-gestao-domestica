begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data)
select ('71000000-0000-4000-8000-'||lpad(numero::text,12,'0'))::uuid,'agenda-'||numero||'@example.test',now(),'{}'::jsonb from generate_series(1,3) numero;
set local role authenticated;
select set_config('request.jwt.claim.sub','71000000-0000-4000-8000-000000000001',true);
select public.criar_alcateia('Agenda A','Admin Agenda','72000000-0000-4000-8000-000000000001');
select set_config('teste.convite',(public.gerar_convite('72000000-0000-4000-8000-000000000001')->'convite'->>'codigo'),true);
select set_config('request.jwt.claim.sub','71000000-0000-4000-8000-000000000002',true);
select public.entrar_com_convite(current_setting('teste.convite'),'Membro Agenda',gen_random_uuid());
select set_config('teste.responsavel',(select id::text from public.membros_alcateia where usuario_id=auth.uid()),true);
do $$
declare familia uuid:='72000000-0000-4000-8000-000000000001'; mensal uuid:='73000000-0000-4000-8000-000000000001';
 semanal uuid:='73000000-0000-4000-8000-000000000002'; responsavel uuid:=current_setting('teste.responsavel')::uuid;
 hoje date:=(now() at time zone 'America/Sao_Paulo')::date; conclusao public.conclusoes_lembrete; repetida public.conclusoes_lembrete;
begin
 perform public.criar_lembrete(familia,mensal,'Mensal 31','2024-01-31','mensal');
 perform public.criar_lembrete(familia,mensal,'Mensal 31','2024-01-31','mensal');
 if (select count(*) from public.lembretes where id=mensal)<>1 then raise exception 'FALHA retry criação'; end if;
 begin perform public.criar_lembrete(familia,mensal,'Outro título','2024-01-31','mensal'); raise exception 'FALHA reuso chave'; exception when invalid_parameter_value then null; end;
 conclusao:=public.concluir_ocorrencia(familia,mensal,'2024-02-29',1);
 repetida:=public.concluir_ocorrencia(familia,mensal,'2024-02-29',1);
 if conclusao.id<>repetida.id or repetida.version<>1 then raise exception 'FALHA idempotência conclusão'; end if;
 perform public.concluir_ocorrencia(familia,mensal,'2024-03-31',1);
 begin perform public.concluir_ocorrencia(familia,mensal,'2024-02-28',1); raise exception 'FALHA dia mensal inválido'; exception when invalid_parameter_value then null; end;
 perform public.reabrir_ocorrencia(familia,mensal,'2024-02-29',1);
 if not exists(select 1 from public.conclusoes_lembrete where id=conclusao.id and deleted_at is not null and version=2) then raise exception 'FALHA desfazer'; end if;
 repetida:=public.concluir_ocorrencia(familia,mensal,'2024-02-29',1);
 if repetida.id<>conclusao.id or repetida.version<>3 then raise exception 'FALHA reconclusão'; end if;
 perform public.criar_lembrete(familia,semanal,'Título antigo',hoje-7,'semanal','00:00',responsavel);
 conclusao:=public.concluir_ocorrencia(familia,semanal,hoje+28,1);
 perform public.editar_lembrete(familia,semanal,1,hoje,'Título futuro',hoje+2,'unico',null,responsavel);
 if not exists(select 1 from public.versoes_lembrete where lembrete_id=semanal and titulo='Título antigo' and vigencia_fim=hoje and substituida_em is null) then raise exception 'FALHA vigência histórica'; end if;
 repetida:=public.concluir_ocorrencia(familia,semanal,hoje-7,2);
 if repetida.snapshot->>'titulo'<>'Título antigo' or repetida.snapshot->>'hora'<>'00:00:00' then raise exception 'FALHA atraso/snapshot'; end if;
 repetida:=public.concluir_ocorrencia(familia,semanal,hoje+28,2);
 if repetida.id<>conclusao.id or repetida.snapshot->>'titulo'<>'Título antigo' then raise exception 'FALHA histórico futuro'; end if;
 begin perform public.reabrir_ocorrencia(familia,semanal,hoje+28,1); raise exception 'FALHA reabrir ocorrência fantasma'; exception when invalid_parameter_value then null; end;
 begin perform public.editar_lembrete(familia,semanal,1,hoje,'Conflito',hoje,'unico'); raise exception 'FALHA CAS'; exception when serialization_failure then null; end;
 begin perform public.editar_lembrete(familia,semanal,2,hoje-1,'Passado',hoje,'unico'); raise exception 'FALHA corte retroativo'; exception when invalid_parameter_value then null; end;
 perform public.editar_lembrete(familia,semanal,2,hoje+1,'Planejado 1',hoje+3,'unico',null,responsavel);
 perform public.editar_lembrete(familia,semanal,3,hoje+2,'Planejado 2',hoje+4,'unico',null,responsavel);
 perform public.editar_lembrete(familia,semanal,4,hoje+1,'Substituição',hoje+5,'unico',null,responsavel);
 if (select count(*) from public.versoes_lembrete where lembrete_id=semanal and substituida_em is not null)<>2 then raise exception 'FALHA substituição futura'; end if;
 perform public.encerrar_lembrete(familia,mensal,1,hoje);
 begin perform public.concluir_ocorrencia(familia,mensal,'9999-12-31',2); raise exception 'FALHA encerramento'; exception when invalid_parameter_value then null; end;
 begin update public.versoes_lembrete set titulo='Bypass'; raise exception 'FALHA DML UPDATE'; exception when insufficient_privilege then null; end;
 begin delete from public.conclusoes_lembrete; raise exception 'FALHA DML DELETE'; exception when insufficient_privilege then null; end;
 begin insert into public.lembretes(id,alcateia_id,criacao_hash) values(gen_random_uuid(),familia,'hash'); raise exception 'FALHA DML INSERT'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','71000000-0000-4000-8000-000000000001',true);
select public.remover_membro('72000000-0000-4000-8000-000000000001',current_setting('teste.responsavel')::uuid,1);
do $$ begin
 if exists(select 1 from public.versoes_lembrete where responsavel_id=current_setting('teste.responsavel')::uuid) then raise exception 'FALHA responsável removido'; end if;
 if (select version from public.lembretes where id='73000000-0000-4000-8000-000000000002')<>6 then raise exception 'FALHA versão ao remover responsável'; end if;
end $$;
select set_config('request.jwt.claim.sub','71000000-0000-4000-8000-000000000003',true);
select public.criar_alcateia('Agenda B','Admin B','72000000-0000-4000-8000-000000000003');
do $$ begin
 if exists(select 1 from public.lembretes) or exists(select 1 from public.versoes_lembrete) or exists(select 1 from public.conclusoes_lembrete) then raise exception 'FALHA RLS agenda A/B'; end if;
 begin perform public.concluir_ocorrencia('72000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001','2024-03-31',2); raise exception 'FALHA RPC cruzada'; exception when insufficient_privilege then null; end;
 begin perform public.criar_lembrete('72000000-0000-4000-8000-000000000003',gen_random_uuid(),'Responsável alheio',current_date,'unico',null,current_setting('teste.responsavel')::uuid); raise exception 'FALHA responsável alheio'; exception when invalid_parameter_value then null; end;
end $$;
reset role;
do $$ begin
 begin insert into public.versoes_lembrete(alcateia_id,lembrete_id,titulo,data_ancora,fuso,recorrencia,vigencia_inicio) values('72000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001','Sobreposição','2024-01-31','UTC','mensal','2024-02-01'); raise exception 'FALHA exclusão de vigência'; exception when exclusion_violation then null; end;
 begin insert into public.versoes_lembrete(alcateia_id,lembrete_id,titulo,data_ancora,fuso,recorrencia,vigencia_inicio,vigencia_fim) values('72000000-0000-4000-8000-000000000003','73000000-0000-4000-8000-000000000002','FK alheia','1900-01-01','UTC','unico','1900-01-01','1900-01-02'); raise exception 'FALHA FK composta'; exception when foreign_key_violation then null; end;
 if (select count(*) from pg_policies where schemaname='public' and tablename in ('lembretes','versoes_lembrete','conclusoes_lembrete'))<>12 then raise exception 'FALHA policies'; end if;
end $$;
set local role anon;
do $$ begin
 begin perform count(*) from public.conclusoes_lembrete; raise exception 'FALHA anon'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'T14: RLS/FKs, vigências, snapshot, conclusão/desfazer, CAS, corte e responsável aprovados' as resultado;
rollback;
