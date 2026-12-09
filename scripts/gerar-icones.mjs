import { chromium } from '@playwright/test'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath, URL } from 'node:url'

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')
const destino = new URL('../public/icons/', import.meta.url)
await mkdir(destino, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const pagina = await browser.newPage()
  for (const tamanho of [192, 512]) {
    await pagina.setViewportSize({ width: tamanho, height: tamanho })
    await pagina.setContent('<style>html,body{margin:0}svg{width:100vw;height:100vh;display:block}</style>' + svg.replace('rx="18"', 'rx="0"'))
    await pagina.screenshot({ path: fileURLToPath(new URL('icon-' + tamanho + '.png', destino)) })
  }
} finally { await browser.close() }
