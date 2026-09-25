'use client'

import { useId, useRef, useState, useTransition } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, X } from 'lucide-react'
import { ACCEPT_IMAGENES } from '@/lib/archivos'
import { subirArchivo } from '@/lib/subir-archivo'

type BaseProps = {
  label: string
  helpText?: string
  bucket: 'productos' | 'proyectos' | 'servicios'
  // Carpeta dentro del bucket (se normaliza a slug): el nombre del producto o el slug del proyecto
  carpeta: string
  required?: boolean
  error?: string
  // Se llama al quitar una imagen del formulario. Proyectos la borra del bucket; productos no,
  // porque la misma URL puede estar en el producto y en una variante.
  onRemove?: (url: string) => void
}

type SingleProps = BaseProps & {
  multiple?: false
  value: string | null
  onChange: (value: string | null) => void
}

type MultipleProps = BaseProps & {
  multiple: true
  value: string[]
  onChange: (value: string[]) => void
  // Muestra flechas para cambiar el orden de la galería
  reordenable?: boolean
  // Muestra "Usar como principal" en cada imagen de la galería
  onUsarComoPrincipal?: (url: string) => void
}

type Props = SingleProps | MultipleProps

const BOTON_MINIATURA =
  'rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-taelco-cian disabled:opacity-30'

// Subida de imágenes del panel: uso único (portada, principal) o múltiple (galería). Sube apenas
// se selecciona el archivo, directo del navegador a Storage con una URL firmada, y guarda la URL
// pública resultante en el estado del formulario padre.
export default function ImageUploader(props: Props) {
  const { label, helpText, bucket, carpeta, required, error: errorExterno, onRemove } = props
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function subirArchivos(archivos: FileList) {
    setError(null)
    const lista = Array.from(archivos)

    startTransition(async () => {
      const subidas: string[] = []
      const errores: string[] = []

      for (const archivo of lista) {
        const resultado = await subirArchivo(bucket, carpeta, archivo)
        if (resultado.ok) subidas.push(resultado.url)
        else errores.push(resultado.error)
      }

      if (subidas.length > 0) {
        if (props.multiple) props.onChange([...props.value, ...subidas])
        else props.onChange(subidas[0])
      }
      if (errores.length > 0) setError(errores.join(' '))
      if (inputRef.current) inputRef.current.value = ''
    })
  }

  function quitarImagen(url: string) {
    if (props.multiple) props.onChange(props.value.filter((actual) => actual !== url))
    else props.onChange(null)
    onRemove?.(url)
  }

  function mover(indice: number, desplazamiento: -1 | 1) {
    if (!props.multiple) return
    const destino = indice + desplazamiento
    if (destino < 0 || destino >= props.value.length) return
    const copia = [...props.value]
    ;[copia[indice], copia[destino]] = [copia[destino], copia[indice]]
    props.onChange(copia)
  }

  // Las fotos de producto suelen venir sobre fondo blanco: se muestran completas, sin recortar
  const ajuste = bucket === 'productos' ? 'bg-white object-contain' : 'object-cover'
  const imagenes = props.multiple ? props.value : props.value ? [props.value] : []
  const mensajeError = error ?? errorExterno

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {helpText && <p className="mb-2 text-xs text-slate-500">{helpText}</p>}

      <div className="flex flex-wrap gap-3">
        {imagenes.map((url, indice) => (
          <div key={url} className="relative h-28 w-40 overflow-hidden rounded-lg border border-slate-200">
            <Image src={url} alt="" fill sizes="160px" className={ajuste} />
            <button
              type="button"
              onClick={() => quitarImagen(url)}
              aria-label={`Quitar imagen ${indice + 1}`}
              className={`absolute right-1 top-1 ${BOTON_MINIATURA}`}
            >
              <X size={14} />
            </button>

            {props.multiple && (props.reordenable || props.onUsarComoPrincipal) && (
              <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1">
                {props.reordenable ? (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => mover(indice, -1)}
                      disabled={indice === 0}
                      aria-label={`Mover imagen ${indice + 1} a la izquierda`}
                      className={BOTON_MINIATURA}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => mover(indice, 1)}
                      disabled={indice === imagenes.length - 1}
                      aria-label={`Mover imagen ${indice + 1} a la derecha`}
                      className={BOTON_MINIATURA}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                ) : (
                  <span />
                )}
                {props.onUsarComoPrincipal && (
                  <button
                    type="button"
                    onClick={() => props.onUsarComoPrincipal?.(url)}
                    title="Usar como principal"
                    aria-label={`Usar imagen ${indice + 1} como principal`}
                    className={BOTON_MINIATURA}
                  >
                    <Star size={14} />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {(props.multiple || !props.value) && (
          <label
            htmlFor={inputId}
            className="flex h-28 w-40 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400 transition-colors hover:border-taelco-cian hover:text-taelco-cian-dark focus-within:border-taelco-azul focus-within:ring-2 focus-within:ring-taelco-azul/20"
          >
            {pending ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
            <span className="text-xs font-semibold">{pending ? 'Subiendo...' : 'Subir imagen'}</span>
            <input
              id={inputId}
              ref={inputRef}
              type="file"
              accept={ACCEPT_IMAGENES}
              multiple={props.multiple}
              disabled={pending}
              aria-invalid={Boolean(mensajeError)}
              aria-describedby={mensajeError ? `${inputId}-error` : undefined}
              onChange={(evento) => {
                if (evento.target.files && evento.target.files.length > 0) subirArchivos(evento.target.files)
              }}
              className="sr-only"
            />
          </label>
        )}
      </div>

      {mensajeError && (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs text-red-600">
          {mensajeError}
        </p>
      )}
    </div>
  )
}
