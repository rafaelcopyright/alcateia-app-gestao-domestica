begin;
delete from public.alcateias where id='62000000-0000-4000-8000-000000000001' and nome='Fixture compras concorrencia';
delete from auth.users where id in ('61000000-0000-4000-8000-000000000001','61000000-0000-4000-8000-000000000002') and raw_app_meta_data->>'fixture'='alcateia-compras-concorrencia';
commit;
select count(*) as fixtures_restantes from auth.users where raw_app_meta_data->>'fixture'='alcateia-compras-concorrencia';
