'use client'

import { useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Loader2, Save, ShieldAlert, TriangleAlert, X } from 'lucide-react'
import { crearFotos, descartarSubida } from '@/app/(admin)/admin/galeria/actions'
import type { ServicioMenu } from '@/lib/servicios'
import ImageUploader from '@/components/admin/ImageUploader'
import type { ProyectoOpcion } from '@/components/admin/GaleriaFotoCard'

const INPUT_CLASSES =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20 aria-[invalid=true]:border-red-400'
const LABEL_CLASSES = 'mb-1 block text-sm font-semibold text-slate-700'

type FotoLote = { url: string; caption: string; alt: string }

export default function GaleriaUploadForm({
  servicios,
  proyectos,
  municipios,
  servicioInicial = '',
}: {
  servicios: ServicioMenu[]
  proyectos: ProyectoOpcion[]
  municipios: string[]
  servicioInicial?: string
}) {
  const router = useRouter()
  const [servicio, setServicio] = useState(servicioInicial)
  const [fotos, setFotos] = useState<FotoLote[]>([])
  const [city, setCity] = useState('')
  const [takenAt, setTakenAt] = useState('')
  const [projectId, setProjectId] = useState('')
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [errorServicio, setErrorServicio] = useState<string | null>(null)

  const nombreServicio = servicios.find((s) => s.slug === servicio)?.nombreCorto
  const altSugerido = nombreServicio ? (city.trim() ? `${nombreServicio} en ${city.trim()}` : nombreServicio) : ''

  // El uploader solo muestra la casilla de subida (value vacío): las fotos subidas se listan abajo,
  // cada una con su descripción y su texto alternativo
  function agregarSubidas(urls: string[]) {
    setFotos((actuales) => [...actuales, ...urls.filter((url) => !actuales.some((foto) => foto.url === url)).map((url) => ({ url, caption: '', alt: '' }))])
  }

  function actualizarFoto(url: string, cambios: Partial<FotoLote>) {
    setFotos((actuales) => actuales.map((foto) => (foto.url === url ? { ...foto, ...cambios } : foto)))
  }

  function quitar(url: string) {
    setFotos((actuales) => actuales.filter((foto) => foto.url !== url))
    // Aún no está guardada en la galería: se borra del almacenamiento
    void descartarSubida(url)
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)
    setErrorServicio(null)
    if (!servicio) {
      setErrorServicio('Elige el servicio antes de guardar.')
      document.getElementById('galeria-servicio')?.focus()
      return
    }
    if (fotos.length === 0) {
      setError('Sube al menos una foto.')
      return
    }

    startTransition(async () => {
      const resultado = await crearFotos({
        service_slug: servicio,
        city,
        taken_at: takenAt,
        project_id: projectId,
        fotos: fotos.map((foto) => ({ image_url: foto.url, caption: foto.caption, alt_text: foto.alt })),
      })
      if (!resultado.ok) {
        setError(resultado.error)
        return
      }
      router.push(`/admin/galeria?servicio=${encodeURIComponent(servicio)}`)
      router.refresh()
    })
  }

  return (
    <form onSubmit={guardar} noValidate className="flex flex-col gap-6">
      <div role="note" className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
        <ShieldAlert size={20} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
        No subas fotos donde se vean placas de vehículos, caras de personas o el nombre del conjunto o la empresa sin autorización.
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <TriangleAlert size={16} className="mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Fotos</h2>
        <div>
          <label htmlFor="galeria-servicio" className={LABEL_CLASSES}>
            Servicio <span className="text-red-600">*</span>
          </label>
          <select
            id="galeria-servicio"
            value={servicio}
            onChange={(e) => {
              setServicio(e.target.value)
              setErrorServicio(null)
            }}
            aria-invalid={Boolean(errorServicio)}
            aria-describedby={errorServicio ? 'galeria-servicio-error' : undefined}
            className={`${INPUT_CLASSES} max-w-md`}
          >
            <option value="">Elige un servicio</option>
            {servicios.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.nombreCorto}
              </option>
            ))}
          </select>
          {errorServicio && (
            <p id="galeria-servicio-error" className="mt-1 text-xs text-red-600">
              {errorServicio}
            </p>
          )}
        </div>

        {servicio ? (
          <ImageUploader
            label="Fotos del trabajo"
            helpText="Puedes elegir varias a la vez. JPG, PNG o WEBP de hasta 5 MB cada una."
            multiple
            bucket="servicios"
            carpeta={servicio}
            value={[]}
            onChange={agregarSubidas}
          />
        ) : (
          <p className="text-sm text-slate-500">Elige el servicio para poder subir las fotos.</p>
        )}
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Datos del lote (opcionales)</h2>
        <p className="-mt-2 text-xs text-slate-500">Se aplican a todas las fotos que subas ahora.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="galeria-municipio" className={LABEL_CLASSES}>
              Municipio
            </label>
            <input id="galeria-municipio" list="galeria-municipios" value={city} onChange={(e) => setCity(e.target.value)} className={INPUT_CLASSES} />
            <datalist id="galeria-municipios">
              {municipios.map((municipio) => (
                <option key={municipio} value={municipio} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="galeria-fecha" className={LABEL_CLASSES}>
              Fecha
            </label>
            <input id="galeria-fecha" type="date" value={takenAt} onChange={(e) => setTakenAt(e.target.value)} className={INPUT_CLASSES} />
          </div>
          <div>
            <label htmlFor="galeria-proyecto" className={LABEL_CLASSES}>
              Proyecto vinculado
            </label>
            <select id="galeria-proyecto" value={projectId} onChange={(e) => setProjectId(e.target.value)} className={INPUT_CLASSES}>
              <option value="">Sin proyecto</option>
              {proyectos.map((proyecto) => (
                <option key={proyecto.id} value={proyecto.id}>
                  {proyecto.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {fotos.length > 0 && (
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Descripción de cada foto</h2>
          <ul className="flex flex-col gap-5">
            {fotos.map((foto, indice) => (
              <li key={foto.url} className="grid grid-cols-1 gap-4 sm:grid-cols-[10rem_1fr]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <Image src={foto.url} alt="" fill sizes="160px" className="object-cover" />
                  <button
                    type="button"
                    onClick={() => quitar(foto.url)}
                    aria-label={`Quitar foto ${indice + 1}`}
                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-taelco-cian"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="flex flex-col gap-3">
                  <div>
                    <label htmlFor={`galeria-caption-${indice}`} className={LABEL_CLASSES}>
                      Descripción de la foto {indice + 1}
                    </label>
                    <textarea
                      id={`galeria-caption-${indice}`}
                      rows={2}
                      maxLength={300}
                      value={foto.caption}
                      onChange={(e) => actualizarFoto(foto.url, { caption: e.target.value })}
                      placeholder="Qué se ve y qué se hizo"
                      className={INPUT_CLASSES}
                    />
                  </div>
                  <div>
                    <label htmlFor={`galeria-alt-${indice}`} className={LABEL_CLASSES}>
                      Texto alternativo
                    </label>
                    <input
                      id={`galeria-alt-${indice}`}
                      maxLength={200}
                      value={foto.alt}
                      onChange={(e) => actualizarFoto(foto.url, { alt: e.target.value })}
                      placeholder={altSugerido}
                      aria-describedby={`galeria-alt-${indice}-ayuda`}
                      className={INPUT_CLASSES}
                    />
                    <p id={`galeria-alt-${indice}-ayuda`} className="mt-1 text-xs text-slate-500">
                      Si lo dejas vacío, se usará: &quot;{altSugerido}&quot;.
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-azul px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {fotos.length === 1 ? 'Guardar foto' : fotos.length > 1 ? `Guardar ${fotos.length} fotos` : 'Guardar fotos'}
        </button>
      </div>
    </form>
  )
}
