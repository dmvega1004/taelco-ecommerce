'use client'

import { useId, useRef, useState, useTransition } from 'react'
import { ArrowDown, ArrowUp, FileText, Loader2, Trash2, Upload } from 'lucide-react'
import { formatPeso } from '@/lib/archivos'
import { subirArchivo } from '@/lib/subir-archivo'
import { TIPOS_DOCUMENTO } from '@/lib/producto-form'

export type DocumentoForm = {
  key: string
  nombre: string
  tipo: string
  url: string
  peso?: string
  paginas: string
}

const INPUT_CLASSES =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20 aria-[invalid=true]:border-red-400'
const LABEL_CLASSES = 'mb-1 block text-xs font-semibold text-slate-600'
const BOTON_ICONO =
  'rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-taelco-cian/15 hover:text-taelco-cian-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-taelco-cian disabled:opacity-30'

// "InBio-Pro-Plus_Datasheet_20250819.pdf" → "InBio Pro Plus Datasheet 20250819"
function nombreDesdeArchivo(nombre: string): string {
  return nombre.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
}

export default function DocumentsEditor({
  carpeta,
  value,
  onChange,
  errores,
}: {
  carpeta: string
  value: DocumentoForm[]
  onChange: (value: DocumentoForm[]) => void
  errores: Record<string, string>
}) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function subir(archivos: FileList) {
    setError(null)
    const lista = Array.from(archivos)
    startTransition(async () => {
      const nuevos: DocumentoForm[] = []
      const fallos: string[] = []
      for (const archivo of lista) {
        const resultado = await subirArchivo('documentos', carpeta, archivo)
        if (!resultado.ok) {
          fallos.push(resultado.error)
          continue
        }
        nuevos.push({
          key: crypto.randomUUID(),
          nombre: nombreDesdeArchivo(archivo.name),
          tipo: 'Ficha técnica',
          url: resultado.url,
          peso: formatPeso(archivo.size),
          paginas: '',
        })
      }
      if (nuevos.length > 0) onChange([...value, ...nuevos])
      if (fallos.length > 0) setError(fallos.join(' '))
      if (inputRef.current) inputRef.current.value = ''
    })
  }

  function actualizar(indice: number, cambios: Partial<DocumentoForm>) {
    onChange(value.map((documento, i) => (i === indice ? { ...documento, ...cambios } : documento)))
  }

  function mover(indice: number, desplazamiento: -1 | 1) {
    const destino = indice + desplazamiento
    if (destino < 0 || destino >= value.length) return
    const copia = [...value]
    ;[copia[indice], copia[destino]] = [copia[destino], copia[indice]]
    onChange(copia)
  }

  return (
    <div className="flex flex-col gap-3">
      {value.length === 0 && <p className="text-sm text-slate-500">Sin documentos. Sube fichas técnicas, manuales o guías en PDF.</p>}

      {value.map((documento, indice) => {
        const id = (campo: string) => `pf-documents-${indice}-${campo}`
        const errorCampo = (campo: string) => errores[`documents.${indice}.${campo}`]
        const tipos: readonly string[] = TIPOS_DOCUMENTO.includes(documento.tipo as (typeof TIPOS_DOCUMENTO)[number])
          ? TIPOS_DOCUMENTO
          : [documento.tipo, ...TIPOS_DOCUMENTO]
        return (
          <div key={documento.key} className="rounded-lg border border-slate-200 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <a
                href={documento.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-taelco-azul hover:text-taelco-azul-hover"
              >
                <FileText size={14} className="flex-shrink-0" />
                <span className="truncate">Ver PDF{documento.peso ? ` · ${documento.peso}` : ''}</span>
              </a>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => mover(indice, -1)} disabled={indice === 0} aria-label={`Subir documento ${indice + 1}`} className={BOTON_ICONO}>
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => mover(indice, 1)}
                  disabled={indice === value.length - 1}
                  aria-label={`Bajar documento ${indice + 1}`}
                  className={BOTON_ICONO}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, i) => i !== indice))}
                  aria-label={`Quitar documento ${indice + 1}`}
                  className="rounded-lg p-1.5 text-red-500 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_12rem_7rem]">
              <div>
                <label htmlFor={id('nombre')} className={LABEL_CLASSES}>
                  Nombre <span className="text-red-600">*</span>
                </label>
                <input
                  id={id('nombre')}
                  value={documento.nombre}
                  onChange={(e) => actualizar(indice, { nombre: e.target.value })}
                  aria-invalid={Boolean(errorCampo('nombre'))}
                  aria-describedby={errorCampo('nombre') ? `${id('nombre')}-error` : undefined}
                  className={INPUT_CLASSES}
                />
                {errorCampo('nombre') && (
                  <p id={`${id('nombre')}-error`} className="mt-1 text-xs text-red-600">
                    {errorCampo('nombre')}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={id('tipo')} className={LABEL_CLASSES}>
                  Tipo
                </label>
                <select
                  id={id('tipo')}
                  value={documento.tipo}
                  onChange={(e) => actualizar(indice, { tipo: e.target.value })}
                  aria-invalid={Boolean(errorCampo('tipo'))}
                  className={INPUT_CLASSES}
                >
                  {tipos.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={id('paginas')} className={LABEL_CLASSES}>
                  Páginas
                </label>
                <input
                  id={id('paginas')}
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={documento.paginas}
                  onChange={(e) => actualizar(indice, { paginas: e.target.value })}
                  aria-invalid={Boolean(errorCampo('paginas'))}
                  aria-describedby={errorCampo('paginas') ? `${id('paginas')}-error` : undefined}
                  className={INPUT_CLASSES}
                />
                {errorCampo('paginas') && (
                  <p id={`${id('paginas')}-error`} className="mt-1 text-xs text-red-600">
                    {errorCampo('paginas')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )
      })}

      <div>
        <label
          htmlFor={inputId}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-taelco-cian hover:text-taelco-cian-dark focus-within:border-taelco-azul focus-within:ring-2 focus-within:ring-taelco-azul/20"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {pending ? 'Subiendo...' : 'Subir PDF'}
          <input
            id={inputId}
            ref={inputRef}
            type="file"
            accept="application/pdf"
            multiple
            disabled={pending}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) subir(e.target.files)
            }}
            className="sr-only"
          />
        </label>
        <p className="mt-1 text-xs text-slate-500">PDF de hasta 20 MB. El peso se calcula solo al subir.</p>
        {error && (
          <p role="alert" className="mt-1.5 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
