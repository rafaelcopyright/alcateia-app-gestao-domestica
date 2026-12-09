begin;
delete from public.alcateias where id='b2000000-0000-4000-8000-000000000001' and nome='Fixture financas concorrencia';
delete from auth.users where id in ('b1000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000002') and raw_app_meta_data->>'fixture'='alcateia-financas-concorrencia';
commit;
select count(*) as fixtures_restantes from auth.users where raw_app_meta_data->>'fixture'='alcateia-financas-concorrencia';
