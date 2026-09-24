'use client'

import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export type PreguntaFrecuente = {
  pregunta: string
  respuesta: ReactNode
}

export default function PreguntasFrecuentes({ preguntas }: { preguntas: PreguntaFrecuente[] }) {
  const [abierta, setAbierta] = useState<number | null>(null)
  const prefijo = useId()

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {preguntas.map(({ pregunta, respuesta }, indice) => {
        const expandida = abierta === indice
        const idBoton = `${prefijo}-pregunta-${indice}`
        const idPanel = `${prefijo}-respuesta-${indice}`

        return (
          <div key={pregunta}>
            <h3>
              <button
                type="button"
                id={idBoton}
                aria-expanded={expandida}
                aria-controls={idPanel}
                onClick={() => setAbierta(expandida ? null : indice)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-bold text-taelco-carbon transition-colors hover:text-taelco-azul focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-taelco-azul"
              >
                {pregunta}
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className={`flex-shrink-0 text-taelco-azul transition-transform duration-200 ${expandida ? 'rotate-180' : ''}`}
                />
              </button>
            </h3>
            <div
              id={idPanel}
              role="region"
              aria-labelledby={idBoton}
              hidden={!expandida}
              className="px-6 pb-6 text-slate-600 leading-relaxed"
            >
              {respuesta}
            </div>
          </div>
        )
      })}
    </div>
  )
}
