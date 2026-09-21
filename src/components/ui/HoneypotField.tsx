'use client'

import { forwardRef } from 'react'
import { CAMPO_TRAMPA } from '@/lib/antispam-shared'

// Campo trampa para bots: oculto con CSS (no type="hidden", que los bots detectan),
// fuera del flujo de tabulación y sin lectores de pantalla. Un humano nunca lo ve ni
// lo completa; un bot que rellena todos los campos del formulario, sí.
const HoneypotField = forwardRef<HTMLInputElement>(function HoneypotField(_props, ref) {
  return (
    <div className="absolute left-[-9999px] top-[-9999px] h-px w-px overflow-hidden" aria-hidden="true">
      <label htmlFor={CAMPO_TRAMPA}>No completar</label>
      <input
        ref={ref}
        id={CAMPO_TRAMPA}
        name={CAMPO_TRAMPA}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  )
})

export default HoneypotField
