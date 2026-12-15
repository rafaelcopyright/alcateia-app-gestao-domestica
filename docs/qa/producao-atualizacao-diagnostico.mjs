/* global self, navigator, MessageChannel, console, document */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
const navegador=await chromium.launch({channel:'chrome',headless:true})
const contexto=await navegador.newContext()
const pagina=await contexto.newPage()
const resultado={url:'https://nossaalcateia-app.netlify.app/entrar',browser:navegador.version()}
try{
 await pagina.goto(resultado.url);await pagina.evaluate(async()=>{await navigator.serviceWorker.ready});await pagina.locator('#nl-badge-frame').waitFor();await pagina.waitForTimeout(500)
 resultado.bundle=await pagina.evaluate(()=>document.scripts[0].src)
 const worker=contexto.serviceWorkers()[0]
 resultado.paginas=contexto.pages().length
 resultado.clientes=await worker.evaluate(async()=>{return(await self.clients.matchAll({type:'window',includeUncontrolled:true})).map(c=>({url:c.url,frameType:c.frameType,type:c.type}))})
 resultado.respostaComBadge=await pagina.evaluate(async()=>{const registro=await navigator.serviceWorker.ready;return new Promise(resolve=>{const canal=new MessageChannel();canal.port1.onmessage=e=>resolve(e.data);registro.active.postMessage({tipo:'ATUALIZAR_ALCATEIA'},[canal.port2])})})
 await pagina.locator('#nl-badge-frame').evaluate(e=>e.remove());await pagina.waitForTimeout(1000)
 resultado.clientesSemIframe=await worker.evaluate(async()=>{return(await self.clients.matchAll({type:'window',includeUncontrolled:true})).map(c=>({url:c.url,frameType:c.frameType,type:c.type}))})
 resultado.respostaSemBadge=await pagina.evaluate(async()=>{const registro=await navigator.serviceWorker.ready;return new Promise(resolve=>{const canal=new MessageChannel();canal.port1.onmessage=e=>resolve(e.data);registro.active.postMessage({tipo:'ATUALIZAR_ALCATEIA'},[canal.port2])})})
}catch(erro){resultado.erro=erro.message.slice(0,1500)}finally{await navegador.close();await writeFile('docs/qa/producao-atualizacao-diagnostico-reteste-2026-12-14.json',JSON.stringify(resultado,null,2));console.log(JSON.stringify(resultado,null,2))}
