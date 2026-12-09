begin;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) values('91000000-0000-4000-8000-000000000001','fusos@example.test',now(),'{}'::jsonb);
set local role authenticated;
select set_config('request.jwt.claim.sub','91000000-0000-4000-8000-000000000001',true);
select public.criar_alcateia('Fusos QA','Admin QA','92000000-0000-4000-8000-000000000001');
do $$
declare fuso text;
begin
 foreach fuso in array array['Factory','posix/America/Sao_Paulo','right/America/Sao_Paulo'] loop
  begin
   perform public.configurar_alcateia('92000000-0000-4000-8000-000000000001','Fusos QA',fuso,1);
   raise exception 'FALHA aceitou fuso incompatível';
  exception when invalid_parameter_value then null;
  end;
 end loop;
 perform public.configurar_alcateia('92000000-0000-4000-8000-000000000001','Fusos QA','UTC',1);
 perform public.configurar_alcateia('92000000-0000-4000-8000-000000000001','Fusos QA','America/Sao_Paulo',2);
end $$;
reset role;
do $$ begin
 begin update public.alcateias set fuso='Factory' where id='92000000-0000-4000-8000-000000000001'; raise exception 'FALHA constraint fuso'; exception when check_violation then null; end;
end $$;
select 'Fusos incompatíveis recusados; UTC e São Paulo aceitos' as resultado;
rollback;
