import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Propriedades {
  titulo: string
  children: ReactNode
  confirmar: () => void
  cancelar: () => void
  pendente: boolean
  rotulo?: string
  destrutiva?: boolean
}

export function Confirmacao({ titulo, children, confirmar, cancelar, pendente, rotulo = 'Confirmar', destrutiva = false }: Propriedades) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const botaoCancelar = useRef<HTMLButtonElement>(null)
  const tituloId = useId()
  useEffect(() => {
    const elemento = dialogo.current
    const focoAnterior = document.activeElement
    elemento?.showModal()
    botaoCancelar.current?.focus()
    return () => { elemento?.close(); if (focoAnterior instanceof HTMLElement && focoAnterior.isConnected) focoAnterior.focus() }
  }, [])
  return <dialog className="confirmation-dialog" ref={dialogo} aria-labelledby={tituloId} onCancel={(evento) => { evento.preventDefault(); if (!pendente) cancelar() }}>
    <h2 id={tituloId}>{titulo}</h2><div className="dialog-content">{children}</div>
    <div className="actions-row"><button ref={botaoCancelar} className="button secondary" disabled={pendente} onClick={cancelar}>Cancelar</button><button className={`button ${destrutiva ? 'destructive' : 'primary'}`} disabled={pendente} onClick={confirmar}>{pendente ? 'Aguarde…' : rotulo}</button></div>
  </dialog>
}
