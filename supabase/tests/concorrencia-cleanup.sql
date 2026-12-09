begin;
delete from public.alcateias where id='91000000-0000-4000-8000-000000000001' and nome='Fixture concorrencia';
delete from auth.users where id::text like '90000000-0000-4000-8000-%' and raw_app_meta_data->>'fixture'='alcateia-concorrencia';
commit;
select count(*) as fixtures_restantes from auth.users where raw_app_meta_data->>'fixture'='alcateia-concorrencia';
