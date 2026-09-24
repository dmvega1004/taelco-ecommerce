'use client'

import type { MouseEvent, ReactNode } from 'react'

// Id de la sección del formulario y evento con el que las tarjetas le piden un asunto
export const ID_FORMULARIO_CONTACTO = 'formulario'
export const EVENTO_ASUNTO_CONTACTO = 'contacto:asunto'

// Enlace a la sección del formulario que además preselecciona el asunto.
// Sin JavaScript sigue funcionando como ancla normal.
export default function BotonAsunto({
  asunto,
  className,
  children,
}: {
  asunto: string
  className?: string
  children: ReactNode
}) {
  const alHacerClic = (e: MouseEvent<HTMLAnchorElement>) => {
    const destino = document.getElementById(ID_FORMULARIO_CONTACTO)
    if (!destino) return
    e.preventDefault()

    window.dispatchEvent(new CustomEvent<string>(EVENTO_ASUNTO_CONTACTO, { detail: asunto }))

    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    destino.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', `#${ID_FORMULARIO_CONTACTO}`)
  }

  return (
    <a href={`#${ID_FORMULARIO_CONTACTO}`} onClick={alHacerClic} className={className}>
      {children}
    </a>
  )
}
