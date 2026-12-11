/* global URL, navigator, document, console */
import { chromium, expect } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
const credencial=JSON.parse(await readFile('.qa/credentials.json','utf8'))[3]
const navegador=await chromium.launch({channel:'chrome',headless:true})
const contexto=await navegador.newContext({viewport:{width:390,height:844},hasTouch:true})
const pagina=await contexto.newPage()
const resultado={commit:'d243601',url:'http://192.168.1.7:4173',browser:navegador.version(),ferramenta:'Playwright Chrome isolado; MCP bloqueado por perfil em uso',erros:[],inclusoes:[],offline:[],toques:[]}
pagina.on('pageerror',erro=>resultado.erros.push(erro.message))
pagina.on('request',requisicao=>{if(new URL(requisicao.url()).pathname.endsWith('/adicionar_item'))resultado.inclusoes.push({metodo:requisicao.method()})})
async function estado(){return pagina.evaluate(()=>({online:navigator.onLine,alertas:[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent),nome:document.querySelector('#novo-item')?.value,readonly:document.querySelector('#novo-item')?.readOnly,disabled:document.querySelector('button[aria-label="Adicionar item"]')?.disabled,invalidos:[...document.querySelectorAll('input:invalid')].map(e=>({id:e.id,validacao:e.validationMessage})),itens:[...document.querySelectorAll('.shopping-item strong')].map(e=>e.textContent)}))}
async function selecionar(){await pagina.getByRole('combobox',{name:'Lista de compras',exact:true}).selectOption({label:'CAOS 1797028070353'});await pagina.getByRole('checkbox',{name:'CAOS Arroz',exact:true}).waitFor()}
try{
 await pagina.goto(resultado.url+'/entrar');await pagina.getByLabel('E-mail',{exact:true}).fill(credencial.email);await pagina.getByLabel('Senha',{exact:true}).fill(credencial.password);await pagina.getByRole('button',{name:'Entrar na minha Alcateia'}).click();await pagina.getByLabel('Novo item',{exact:true}).waitFor({timeout:30000});await selecionar()
 for(let repeticao=0;repeticao<4;repeticao++){
  if(repeticao){await pagina.reload();await selecionar()}
  if(repeticao===3){await pagina.getByRole('button',{name:'Limpar itens comprados'}).click();await pagina.getByRole('button',{name:'Limpar comprados',exact:true}).click();await expect(pagina.locator('.shopping-item')).toHaveCount(0);await pagina.getByRole('button',{name:'Desfazer limpeza'}).click();await expect(pagina.getByRole('checkbox',{name:'CAOS Arroz',exact:true})).toBeChecked()}
  const nome=pagina.getByLabel('Novo item',{exact:true});await nome.fill('CAOS '+'á'.repeat(10000));await nome.fill('CAOS Quantidade');await pagina.getByText('Quantidade e categoria',{exact:true}).click();await pagina.getByLabel('Quantidade',{exact:false}).fill('-1');await nome.press('Enter');await expect(pagina.getByRole('alert')).toContainText('maior que zero');await pagina.getByLabel('Quantidade',{exact:false}).fill('');await nome.fill('');await expect(pagina.getByRole('button',{name:'Adicionar item',exact:true})).toBeEnabled();await contexto.setOffline(true);await nome.fill('QA CAOS OFFLINE');const antes=await estado();await nome.press('Enter');await pagina.waitForTimeout(1200);const depoisEnter=await estado();await pagina.getByRole('button',{name:'Adicionar item',exact:true}).click();await pagina.waitForTimeout(1200);const depoisClique=await estado();resultado.offline.push({repeticao,antes,depoisEnter,depoisClique});await contexto.setOffline(false);await pagina.reload();await selecionar();resultado.offline.at(-1).reconectado=await estado()
 }
 await pagina.setViewportSize({width:768,height:844});const checkbox=pagina.getByRole('checkbox',{name:'CAOS Arroz',exact:true});await checkbox.scrollIntoViewIfNeeded();await pagina.waitForTimeout(500)
 for(const ponto of ['canto','centro','bordaEsquerda','bordaDireita','bordaSuperior','bordaInferior']){
  await checkbox.scrollIntoViewIfNeeded();await pagina.waitForTimeout(200);const caixa=await checkbox.boundingBox();const x=ponto==='canto'||ponto==='bordaEsquerda'?caixa.x+2:ponto==='bordaDireita'?caixa.x+caixa.width-2:caixa.x+caixa.width/2;const y=ponto==='canto'||ponto==='bordaSuperior'?caixa.y+2:ponto==='bordaInferior'?caixa.y+caixa.height-2:caixa.y+caixa.height/2;
  const atingido=await pagina.evaluate(({x,y})=>{const elemento=document.elementFromPoint(x,y);return{tag:elemento?.tagName,classe:elemento?.className,checkbox:!!elemento?.closest('[role=checkbox]')}},{x,y});const antes=await checkbox.getAttribute('aria-checked');await pagina.touchscreen.tap(x,y);await pagina.waitForTimeout(1000);await expect(checkbox).toHaveAttribute('aria-disabled','false');resultado.toques.push({ponto,caixa,atingido,antes,depois:await checkbox.getAttribute('aria-checked')})
 }
 if(await checkbox.getAttribute('aria-checked')!=='true'){await checkbox.click();await expect(checkbox).toHaveAttribute('aria-disabled','false')}
 await pagina.reload();await selecionar();resultado.final=await estado();resultado.finalComprado=await pagina.getByRole('checkbox',{name:'CAOS Arroz',exact:true}).getAttribute('aria-checked')
}catch(erro){resultado.falha=erro.message.slice(0,1500)}finally{await contexto.setOffline(false);await navegador.close();await writeFile('docs/qa/triagem-caos-2026-12-11.json',JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado,null,2))}
