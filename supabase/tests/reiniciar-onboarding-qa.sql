-- Exclusivamente ambiente dedicado de desenvolvimento. Exige marcador de fixture Auth.
begin;
delete from public.alcateias a using auth.users u
where a.criador_id=u.id and a.nome in ('Casa Onboarding QA','Casa Onboarding QA editada')
and u.email='alcateia.qa.4@example.test'
and u.raw_app_meta_data->>'fixture'='alcateia-ui-qa';
delete from private.tentativas_convite t using auth.users u
where t.usuario_id=u.id and u.email in ('alcateia.qa.2@example.test','alcateia.qa.4@example.test')
and u.raw_app_meta_data->>'fixture'='alcateia-ui-qa';
commit;
