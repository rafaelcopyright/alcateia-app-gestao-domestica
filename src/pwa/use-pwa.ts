import { useEffect, useRef, useState } from 'react'
import { queryClient } from '../shared/lib/query-client'

interface EventoInstalacao extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
const INTERVALO_VERIFICACAO = 60 * 60 * 1000
const LIMITE_ATIVACAO = 15_000

function possuiFormularioPreenchido() {
  if (document.querySelector('dialog[open]')) return true
  return Array.from(document.forms).some((formulario) => Array.from(formulario.elements).some((elemento) =>
    (elemento instanceof HTMLInputElement && ['text', 'email', 'password', 'number', 'tel'].includes(elemento.type) || elemento instanceof HTMLTextAreaElement) && elemento.value.trim() !== ''))
}
function solicitarAtivacao(worker: ServiceWorker): Promise<string> {
  return new Promise((resolve, reject) => {
    const canal = new MessageChannel()
    const limite = window.setTimeout(() => { canal.port1.close(); reject(new Error('A atualização demorou. Tente novamente.')) }, LIMITE_ATIVACAO)
    canal.port1.onmessage = (evento: MessageEvent<unknown>) => {
      clearTimeout(limite); canal.port1.close()
      if (typeof evento.data !== 'string') { reject(new Error('Não foi possível confirmar a atualização.')); return }
      resolve(evento.data)
    }
    worker.postMessage({ tipo: 'ATUALIZAR_ALCATEIA' }, [canal.port2])
  })
}
export function usePwa() {
  const registro = useRef<ServiceWorkerRegistration | null>(null)
  const instalacao = useRef<EventoInstalacao | null>(null)
  const atualizacaoSolicitada = useRef(false)
  const [podeInstalar, definirPodeInstalar] = useState(false)
  const [novaVersao, definirNovaVersao] = useState(false)
  const [mensagem, definirMensagem] = useState('')
  const [atualizando, definirAtualizando] = useState(false)

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    let ativo = true
    let worker: ServiceWorker | null = null
    function conferirEspera() { if (ativo) definirNovaVersao(Boolean(registro.current?.waiting)) }
    function acompanharInstalacao() {
      worker = registro.current?.installing ?? null
      worker?.addEventListener('statechange', conferirEspera)
    }
    function conferirAtualizacao() {
      if (!navigator.onLine || document.visibilityState !== 'visible') return
      void registro.current?.update().catch(() => { if (ativo) definirMensagem('Não foi possível verificar atualizações. Tente novamente quando a conexão estiver estável.') })
    }
    function controlarNovaVersao() { if (atualizacaoSolicitada.current) location.reload() }
    void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((resultado) => {
      if (!ativo) return
      registro.current = resultado
      conferirEspera()
      resultado.addEventListener('updatefound', acompanharInstalacao)
      acompanharInstalacao()
    }).catch(() => { if (ativo) definirMensagem('A instalação offline não ficou disponível. Você pode continuar usando o app com conexão.') })
    navigator.serviceWorker.addEventListener('controllerchange', controlarNovaVersao)
    document.addEventListener('visibilitychange', conferirAtualizacao)
    const intervalo = window.setInterval(conferirAtualizacao, INTERVALO_VERIFICACAO)
    return () => {
      ativo = false
      clearInterval(intervalo)
      registro.current?.removeEventListener('updatefound', acompanharInstalacao)
      worker?.removeEventListener('statechange', conferirEspera)
      navigator.serviceWorker.removeEventListener('controllerchange', controlarNovaVersao)
      document.removeEventListener('visibilitychange', conferirAtualizacao)
    }
  }, [])
  useEffect(() => {
    function oferecerInstalacao(evento: Event) {
      evento.preventDefault()
      instalacao.current = evento as EventoInstalacao
      definirPodeInstalar(true)
    }
    function instalado() { definirPodeInstalar(false); instalacao.current = null }
    window.addEventListener('beforeinstallprompt', oferecerInstalacao)
    window.addEventListener('appinstalled', instalado)
    return () => { window.removeEventListener('beforeinstallprompt', oferecerInstalacao); window.removeEventListener('appinstalled', instalado) }
  }, [])

  async function instalar() {
    if (!instalacao.current) return
    try { await instalacao.current.prompt(); await instalacao.current.userChoice; definirPodeInstalar(false); instalacao.current = null }
    catch { definirMensagem('Não foi possível abrir a instalação. Tente pelo menu do navegador.') }
  }
  async function atualizar() {
    if (atualizando) return
    if (queryClient.isMutating() > 0) { definirMensagem('Aguarde o envio das alterações antes de atualizar.'); return }
    if (possuiFormularioPreenchido()) { definirMensagem('Conclua ou cancele o formulário e volte a uma tela sem campos preenchidos antes de atualizar.'); return }
    const worker = registro.current?.waiting
    if (!worker) { definirNovaVersao(false); return }
    definirAtualizando(true)
    atualizacaoSolicitada.current = true
    try {
      const resposta = await solicitarAtivacao(worker)
      if (resposta === 'atualizando') return
      atualizacaoSolicitada.current = false
      definirAtualizando(false)
      definirMensagem('Feche as outras abas do Alcateia antes de atualizar. Seus dados não foram alterados.')
    } catch (erro) {
      atualizacaoSolicitada.current = false
      definirAtualizando(false)
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível atualizar agora.')
    }
  }
  return { podeInstalar, novaVersao, mensagem, atualizando, instalar, atualizar, dispensar: () => { definirPodeInstalar(false); definirMensagem('') } }
}
