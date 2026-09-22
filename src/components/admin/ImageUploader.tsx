'use client'

import { useRef, useState, useTransition } from 'react'
import Image from 'next/image'
import { ImagePlus, Loader2, X } from 'lucide-react'
import { eliminarImagenProyecto, subirImagenProyecto } from '@/app/(admin)/admin/proyectos/upload-actions'

type BaseProps = {
  label: string
  helpText?: string
  slugProyecto: string
  required?: boolean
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
}

type Props = SingleProps | MultipleProps

// Subida de imágenes al bucket `proyectos`: un solo componente para portada, "antes"
// (uso único) y galería (uso múltiple). Sube apenas se selecciona el archivo y guarda
// la URL pública resultante en el estado del formulario padre.
export default function ImageUploader(props: Props) {
  const { label, helpText, slugProyecto, required } = props
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function subirArchivos(archivos: FileList) {
    setError(null)

    startTransition(async () => {
      for (const archivo of Array.from(archivos)) {
        const formData = new FormData()
        formData.set('file', archivo)
        formData.set('slug', slugProyecto)

        const resultado = await subirImagenProyecto(formData)

        if (!resultado.ok) {
          setError(resultado.error)
          continue
        }

        if (props.multiple) {
          props.onChange([...props.value, resultado.url])
        } else {
          props.onChange(resultado.url)
        }
      }

      if (inputRef.current) inputRef.current.value = ''
    })
  }

  function quitarImagen(url: string) {
    if (props.multiple) {
      props.onChange(props.value.filter((actual) => actual !== url))
    } else {
      props.onChange(null)
    }
    // Se borra del bucket en segundo plano; si falla, la imagen queda huérfana pero
    // ya no aparece en el formulario, que es lo que le importa a quien lo usa.
    void eliminarImagenProyecto(url)
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {helpText && <p className="mb-2 text-xs text-slate-500">{helpText}</p>}

      <div className="flex flex-wrap gap-3">
        {!props.multiple && props.value && (
          <div className="group relative h-28 w-40 overflow-hidden rounded-lg border border-slate-200">
            <Image src={props.value} alt="" fill sizes="160px" className="object-cover" />
            <button
              type="button"
              onClick={() => quitarImagen(props.value as string)}
              aria-label="Quitar imagen"
              className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-black/80"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {props.multiple &&
          props.value.map((url) => (
            <div key={url} className="group relative h-28 w-40 overflow-hidden rounded-lg border border-slate-200">
              <Image src={url} alt="" fill sizes="160px" className="object-cover" />
              <button
                type="button"
                onClick={() => quitarImagen(url)}
                aria-label="Quitar imagen"
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-black/80"
              >
                <X size={14} />
              </button>
            </div>
          ))}

        {(props.multiple || !props.value) && (
          <label className="flex h-28 w-40 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400 transition-colors hover:border-taelco-azul hover:text-taelco-azul">
            {pending ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
            <span className="text-xs font-semibold">{pending ? 'Subiendo...' : 'Subir imagen'}</span>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple={props.multiple}
              disabled={pending}
              onChange={(evento) => {
                if (evento.target.files && evento.target.files.length > 0) subirArchivos(evento.target.files)
              }}
              className="hidden"
            />
          </label>
        )}
      </div>

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  )
}
