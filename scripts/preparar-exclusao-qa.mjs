import { readFileSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import process from 'node:process'

const ambiente = readFileSync('.env.local', 'utf8')
if (!/^VITE_SUPABASE_URL=https:\/\/nfytqeddgkiwzkuhtnjw\.supabase\.co\s*$/m.test(ambiente)) throw new Error('Use somente o projeto Alcateia dedicado de teste.')
const base = JSON.parse(readFileSync('.qa/credentials.json', 'utf8'))[0]
if (!base?.password) throw new Error('Fixture base de QA ausente.')
const contas = Array.from({ length: 5 }, () => {
  const id = randomUUID()
  return { id, email: `exclusao.${id}@example.test`, password: base.password }
})
writeFileSync('.qa/privacy-credentials.json', JSON.stringify(contas))
const valores = contas.map(conta => `('${conta.id}'::uuid,'${conta.email}')`).join(',')
const ids = contas.map(conta => `'${conta.id}'`).join(',')
writeFileSync('.qa/preparar-exclusao.sql', `begin;
insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data,confirmation_token,email_change,email_change_token_new,recovery_token)
select '00000000-0000-0000-0000-000000000000',v.id,'authenticated','authenticated',v.email,u.encrypted_password,now(),now(),now(),jsonb_build_object('provider','email','providers',jsonb_build_array('email'),'fixture','alcateia-exclusao-qa'),'{}','','','',''
from (values ${valores})v(id,email) cross join auth.users u where u.email='alcateia.qa.1@example.test' and u.raw_app_meta_data->>'fixture'='alcateia-ui-qa';
insert into auth.identities(provider_id,user_id,identity_data,provider,created_at,updated_at) select id::text,id,jsonb_build_object('sub',id,'email',email,'email_verified',true),'email',now(),now() from auth.users where id in (${ids}) and raw_app_meta_data->>'fixture'='alcateia-exclusao-qa';
commit;`)
writeFileSync('.qa/limpar-exclusao.sql', `begin;
delete from public.alcateias where criador_id in (select id from auth.users where id in (${ids}) and raw_app_meta_data->>'fixture'='alcateia-exclusao-qa');
delete from auth.users where id in (${ids}) and raw_app_meta_data->>'fixture'='alcateia-exclusao-qa';
commit;`)
process.stdout.write('Fixtures e SQL preparados em .qa/. Aplicar somente no projeto dedicado antes do teste; executar limpeza depois.\n')
