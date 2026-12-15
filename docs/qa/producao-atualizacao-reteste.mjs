/* global document, navigator, console, performance */
import { chromium, expect } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
const navegador=await chromium.launch({channel:'chrome',headless:true})
const contexto=await navegador.newContext()
const pagina=await contexto.newPage()
const resultado={url:'https://nossaalcateia-app.netlify.app/entrar',browser:navegador.version()}
try{
 await pagina.goto(resultado.url);await pagina.getByRole('heading',{name:'Bom ter você por aqui.'}).waitFor();await pagina.locator('#nl-badge-frame').waitFor();await pagina.evaluate(async()=>{await navigator.serviceWorker.ready});resultado.bundleAnterior=await pagina.evaluate(()=>document.scripts[0].src);console.log('READY '+resultado.bundleAnterior)
 await expect.poll(async()=>pagina.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update();return !!r.waiting}),{timeout:240000,intervals:[2000]}).toBe(true)
 await expect(pagina.getByRole('button',{name:'Atualizar agora'})).toBeVisible();await pagina.getByLabel('E-mail',{exact:true}).fill('QA14-nao-enviado@example.test');await pagina.getByRole('button',{name:'Atualizar agora'}).click();await expect(pagina.getByText('Conclua ou cancele o formulário',{exact:false})).toBeVisible();resultado.formularioProtegido=true;await pagina.getByLabel('E-mail',{exact:true}).fill('')
 const outra=await contexto.newPage();await outra.goto(resultado.url);await outra.getByRole('heading',{name:'Bom ter você por aqui.'}).waitFor();await pagina.getByRole('button',{name:'Atualizar agora'}).click();await expect(pagina.getByText('Feche as outras abas',{exact:false})).toBeVisible();resultado.duasAbasBloqueadas=true;await outra.close();await pagina.waitForTimeout(500);const origem=await pagina.evaluate(()=>performance.timeOrigin);await pagina.getByRole('button',{name:'Atualizar agora'}).click();await expect.poll(()=>pagina.evaluate(()=>performance.timeOrigin),{timeout:20000}).toBeGreaterThan(origem);await pagina.getByRole('heading',{name:'Bom ter você por aqui.'}).waitFor();await expect(pagina.getByRole('button',{name:'Atualizar agora'})).toHaveCount(0);resultado.bundleNovo=await pagina.evaluate(()=>document.scripts[0].src);resultado.seloPresente=await pagina.locator('#nl-badge-frame').count();resultado.aprovado=resultado.bundleNovo!==resultado.bundleAnterior
}catch(erro){resultado.erro=erro.message.slice(0,2000)}finally{await navegador.close();await writeFile('docs/qa/producao-atualizacao-reteste-2026-12-14.json',JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado,null,2))}
