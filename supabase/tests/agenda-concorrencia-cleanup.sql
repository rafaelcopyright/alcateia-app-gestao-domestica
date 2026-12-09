begin;
delete from public.alcateias where id='82000000-0000-4000-8000-000000000001' and nome='Fixture agenda concorrencia';
delete from auth.users where id in ('81000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000002') and raw_app_meta_data->>'fixture'='alcateia-agenda-concorrencia';
commit;
select count(*) as fixtures_restantes from auth.users where raw_app_meta_data->>'fixture'='alcateia-agenda-concorrencia';
