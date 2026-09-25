'use client'

import { useId, useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Eye, EyeOff, Loader2, Pencil, Star, Trash2, X } from 'lucide-react'
import {
  actualizarFoto,
  alternarActivaFoto,
  alternarPortada,
  eliminarFoto,
  moverFoto,
} from '@/app/(admin)/admin/galeria/actions'
import type { ServicePhoto } from '@/lib/galeria'
import type { ServicioMenu } from '@/lib/servicios'
import Badge from '@/components/admin/Badge'

const INPUT_CLASSES =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20'
const LABEL_CLASSES = 'mb-1 block text-xs font-semibold text-slate-600'
const BOTON = 'rounded-lg p-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-taelco-cian disabled:opacity-40'

export type ProyectoOpcion = { id: string; title: string }

export default function GaleriaFotoCard({
  foto,
  servicios,
  proyectos,
}: {
  foto: ServicePhoto
  servicios: ServicioMenu[]
  proyectos: ProyectoOpcion[]
}) {
  const id = useId()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [editando, setEditando] = useState(false)

  const [servicio, setServicio] = useState(foto.service_slug)
  const [caption, setCaption] = useState(foto.caption ?? '')
  const [altText, setAltText] = useState(foto.alt_text ?? '')
  const [city, setCity] = useState(foto.city ?? '')
  const [takenAt, setTakenAt] = useState(foto.taken_at ?? '')
  const [projectId, setProjectId] = useState(foto.project_id ?? '')

  const nombreServicio = servicios.find((s) => s.slug === foto.service_slug)?.nombreCorto ?? foto.service_slug
  const descripcion = foto.caption || foto.alt_text || 'Sin descripción'

  function ejecutar(accion: () => Promise<{ ok: boolean; error?: string }>, alTerminar?: () => void) {
    setError(null)
    startTransition(async () => {
      const resultado = await accion()
      if (!resultado.ok) setError(resultado.error ?? 'No se pudo completar la acción.')
      else alTerminar?.()
    })
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    ejecutar(
      () => actualizarFoto(foto.id, { service_slug: servicio, caption, alt_text: altText, city, taken_at: takenAt, project_id: projectId }),
      () => setEditando(false)
    )
  }

  function eliminar() {
    if (!window.confirm('¿Eliminar esta foto? Se borra de la galería y del almacenamiento. No se puede deshacer.')) return
    ejecutar(() => eliminarFoto(foto.id))
  }

  return (
    <li className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm ${foto.active ? 'border-slate-200' : 'border-dashed border-slate-300'}`}>
      <div className={`relative aspect-[4/3] bg-slate-100 ${foto.active ? '' : 'opacity-60'}`}>
        <Image src={foto.image_url} alt={foto.alt_text ?? ''} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw" className="object-cover" />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {foto.is_cover && foto.active && <Badge color="cyan">Portada</Badge>}
          {!foto.active && <Badge color="slate">Oculta</Badge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-xs font-bold uppercase tracking-wide text-taelco-cian-dark">{nombreServicio}</p>
        <p className="line-clamp-2 text-sm text-slate-700">{descripcion}</p>
        {(foto.city || foto.taken_at) && <p className="text-xs text-slate-400">{[foto.city, foto.taken_at].filter(Boolean).join(' · ')}</p>}

        <div className="mt-auto flex flex-wrap items-center gap-1 border-t border-slate-100 pt-2">
          <button type="button" onClick={() => ejecutar(() => moverFoto(foto.id, -1))} disabled={pending} aria-label="Mover antes" title="Mover antes" className={`${BOTON} text-slate-500 hover:bg-taelco-cian/15 hover:text-taelco-cian-dark`}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" onClick={() => ejecutar(() => moverFoto(foto.id, 1))} disabled={pending} aria-label="Mover después" title="Mover después" className={`${BOTON} text-slate-500 hover:bg-taelco-cian/15 hover:text-taelco-cian-dark`}>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            onClick={() => ejecutar(() => alternarPortada(foto.id, !foto.is_cover))}
            disabled={pending || !foto.active}
            aria-pressed={foto.is_cover}
            aria-label={foto.is_cover ? 'Quitar como portada' : 'Marcar como portada'}
            title={foto.active ? (foto.is_cover ? 'Quitar como portada' : 'Marcar como portada') : 'Activa la foto para usarla como portada'}
            className={`${BOTON} ${foto.is_cover ? 'text-taelco-cian-dark hover:bg-taelco-cian/15' : 'text-slate-400 hover:bg-taelco-cian/15 hover:text-taelco-cian-dark'}`}
          >
            <Star size={16} fill={foto.is_cover ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => ejecutar(() => alternarActivaFoto(foto.id, !foto.active))}
            disabled={pending}
            aria-label={foto.active ? 'Ocultar' : 'Activar'}
            title={foto.active ? 'Ocultar' : 'Activar'}
            className={`${BOTON} ${foto.active ? 'text-green-600 hover:bg-green-50' : 'text-slate-400 hover:bg-slate-100'}`}
          >
            {foto.active ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setEditando((valor) => !valor)}
            aria-expanded={editando}
            aria-controls={`${id}-editar`}
            aria-label="Editar"
            title="Editar"
            className={`${BOTON} text-slate-500 hover:bg-taelco-cian/15 hover:text-taelco-cian-dark`}
          >
            {editando ? <X size={16} /> : <Pencil size={16} />}
          </button>
          <button type="button" onClick={eliminar} disabled={pending} aria-label="Eliminar" title="Eliminar" className={`${BOTON} ml-auto text-red-500 hover:bg-red-50`}>
            <Trash2 size={16} />
          </button>
          {pending && <Loader2 size={14} className="animate-spin text-slate-400" aria-label="Procesando" />}
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}

        {editando && (
          <form id={`${id}-editar`} onSubmit={guardar} className="mt-1 flex flex-col gap-2 border-t border-slate-100 pt-3">
            <div>
              <label htmlFor={`${id}-servicio`} className={LABEL_CLASSES}>
                Servicio
              </label>
              <select id={`${id}-servicio`} value={servicio} onChange={(e) => setServicio(e.target.value)} className={INPUT_CLASSES}>
                {servicios.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.nombreCorto}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-caption`} className={LABEL_CLASSES}>
                Descripción
              </label>
              <textarea id={`${id}-caption`} rows={2} maxLength={300} value={caption} onChange={(e) => setCaption(e.target.value)} className={INPUT_CLASSES} />
            </div>
            <div>
              <label htmlFor={`${id}-alt`} className={LABEL_CLASSES}>
                Texto alternativo
              </label>
              <input id={`${id}-alt`} maxLength={200} value={altText} onChange={(e) => setAltText(e.target.value)} className={INPUT_CLASSES} />
              <p className="mt-1 text-xs text-slate-400">Si lo dejas vacío, se usa el nombre del servicio y el municipio.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor={`${id}-city`} className={LABEL_CLASSES}>
                  Municipio
                </label>
                <input id={`${id}-city`} value={city} onChange={(e) => setCity(e.target.value)} className={INPUT_CLASSES} />
              </div>
              <div>
                <label htmlFor={`${id}-fecha`} className={LABEL_CLASSES}>
                  Fecha
                </label>
                <input id={`${id}-fecha`} type="date" value={takenAt} onChange={(e) => setTakenAt(e.target.value)} className={INPUT_CLASSES} />
              </div>
            </div>
            <div>
              <label htmlFor={`${id}-proyecto`} className={LABEL_CLASSES}>
                Proyecto vinculado
              </label>
              <select id={`${id}-proyecto`} value={projectId} onChange={(e) => setProjectId(e.target.value)} className={INPUT_CLASSES}>
                <option value="">Sin proyecto</option>
                {proyectos.map((proyecto) => (
                  <option key={proyecto.id} value={proyecto.id}>
                    {proyecto.title}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={pending}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-taelco-azul px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover disabled:opacity-70"
            >
              {pending && <Loader2 size={14} className="animate-spin" />}
              Guardar
            </button>
          </form>
        )}
      </div>
    </li>
  )
}
