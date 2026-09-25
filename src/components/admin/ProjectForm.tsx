'use client'

import { useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Save, Trash2, TriangleAlert } from 'lucide-react'
import { SECTORES, TIPOS_TRABAJO, type Project, type Sector, type WorkType } from '@/lib/proyectos'
import { generarSlug } from '@/lib/utils'
import { MARCAS } from '@/lib/marcas'
import type { ServicioMenu } from '@/lib/servicios'
import { actualizarProyecto, crearProyecto, eliminarProyecto, type ProyectoInput } from '@/app/(admin)/admin/proyectos/actions'
import ImageUploader from '@/components/admin/ImageUploader'
import { eliminarImagenProyecto } from '@/app/(admin)/admin/proyectos/upload-actions'

const INPUT_CLASSES =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20'
const LABEL_CLASSES = 'mb-1 block text-sm font-semibold text-slate-700'
const HELP_CLASSES = 'mt-1 text-xs text-slate-500'

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

// `servicios` llega del servidor (SERVICIOS_MENU) para no cargar en el navegador todo el contenido de servicios.ts
export default function ProjectForm({ project, servicios }: { project?: Project | null; servicios: ServicioMenu[] }) {
  const router = useRouter()
  const esEdicion = Boolean(project)

  const [title, setTitle] = useState(project?.title ?? '')
  const [slug, setSlug] = useState(project?.slug ?? '')
  const [slugManual, setSlugManual] = useState(esEdicion)
  const [workType, setWorkType] = useState<WorkType>(project?.work_type ?? 'instalacion')
  const [sector, setSector] = useState<Sector | ''>(project?.sector ?? '')
  const [city, setCity] = useState(project?.city ?? '')
  const [completedAt, setCompletedAt] = useState(project?.completed_at ?? '')
  const [clientName, setClientName] = useState(project?.client_name ?? '')
  const [showClientName, setShowClientName] = useState(project?.show_client_name ?? false)
  const [problem, setProblem] = useState(project?.problem ?? '')
  const [solution, setSolution] = useState(project?.solution ?? '')
  const [equipment, setEquipment] = useState(project?.equipment ?? '')
  const [brands, setBrands] = useState<string[]>(project?.brands ?? [])
  const [services, setServices] = useState<string[]>(project?.services ?? [])
  const [coverUrl, setCoverUrl] = useState<string | null>(project?.cover_url ?? null)
  const [beforeUrl, setBeforeUrl] = useState<string | null>(project?.before_url ?? null)
  const [galleryUrls, setGalleryUrls] = useState<string[]>(project?.gallery_urls ?? [])
  const [featured, setFeatured] = useState(project?.featured ?? false)
  const [active, setActive] = useState(project?.active ?? true)
  const [sortOrder, setSortOrder] = useState(project?.sort_order ?? 0)

  const [pending, startTransition] = useTransition()
  const [eliminando, startEliminarTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  // Una imagen quitada del proyecto se borra del bucket en segundo plano; si falla, queda
  // huérfana pero ya no aparece en el formulario, que es lo que le importa a quien lo usa.
  function borrarDelBucket(url: string) {
    void eliminarImagenProyecto(url)
  }

  function handleTitleChange(valor: string) {
    setTitle(valor)
    if (!slugManual) setSlug(generarSlug(valor))
  }

  function handleSlugChange(valor: string) {
    setSlug(valor)
    setSlugManual(true)
  }

  function toggleServicio(slugServicio: string) {
    setServices((actuales) =>
      actuales.includes(slugServicio) ? actuales.filter((s) => s !== slugServicio) : [...actuales, slugServicio]
    )
  }

  function toggleBrand(slugMarca: string) {
    setBrands((actuales) => (actuales.includes(slugMarca) ? actuales.filter((b) => b !== slugMarca) : [...actuales, slugMarca]))
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)

    const input: ProyectoInput = {
      slug: slug.trim(),
      title: title.trim(),
      work_type: workType,
      sector: sector || null,
      city: city.trim() || null,
      completed_at: completedAt || null,
      client_name: clientName.trim() || null,
      show_client_name: showClientName,
      problem: problem.trim() || null,
      solution: solution.trim() || null,
      equipment: equipment.trim() || null,
      brands,
      services,
      cover_url: coverUrl,
      before_url: beforeUrl,
      gallery_urls: galleryUrls,
      featured,
      sort_order: Number(sortOrder) || 0,
      active,
    }

    startTransition(async () => {
      const resultado = project ? await actualizarProyecto(project.id, input) : await crearProyecto(input)

      if (!resultado.ok) {
        setError(resultado.error ?? 'No se pudo guardar el proyecto.')
        return
      }

      router.push('/admin/proyectos')
      router.refresh()
    })
  }

  function handleEliminar() {
    if (!project) return
    if (!window.confirm(`¿Eliminar el proyecto "${project.title}"? Esta acción no se puede deshacer y borrará también sus imágenes.`)) return

    setError(null)
    startEliminarTransition(async () => {
      const resultado = await eliminarProyecto(project.id)
      if (!resultado.ok) {
        setError(resultado.error ?? 'No se pudo eliminar el proyecto.')
        return
      }
      router.push('/admin/proyectos')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <TriangleAlert size={16} className="mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <SectionCard title="Identificación">
        <div>
          <label htmlFor="title" className={LABEL_CLASSES}>
            Título <span className="text-red-600">*</span>
          </label>
          <input
            id="title"
            required
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Automatización de acceso — Conjunto Floridablanca"
            className={INPUT_CLASSES}
          />
        </div>

        <div>
          <label htmlFor="slug" className={LABEL_CLASSES}>
            Slug <span className="text-red-600">*</span>
          </label>
          <input
            id="slug"
            required
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            className={`${INPUT_CLASSES} font-mono`}
          />
          <p className={HELP_CLASSES}>Se genera solo a partir del título, pero puedes editarlo.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="work_type" className={LABEL_CLASSES}>
              Tipo de trabajo <span className="text-red-600">*</span>
            </label>
            <select id="work_type" required value={workType} onChange={(e) => setWorkType(e.target.value as WorkType)} className={INPUT_CLASSES}>
              {Object.entries(TIPOS_TRABAJO).map(([valor, info]) => (
                <option key={valor} value={valor}>
                  {info.label}
                </option>
              ))}
            </select>
            {TIPOS_TRABAJO[workType].description && <p className={HELP_CLASSES}>{TIPOS_TRABAJO[workType].description}</p>}
          </div>

          <div>
            <label htmlFor="sector" className={LABEL_CLASSES}>
              Sector
            </label>
            <select id="sector" value={sector} onChange={(e) => setSector(e.target.value as Sector | '')} className={INPUT_CLASSES}>
              <option value="">Sin especificar</option>
              {Object.entries(SECTORES).map(([valor, label]) => (
                <option key={valor} value={valor}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="city" className={LABEL_CLASSES}>
              Municipio
            </label>
            <input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Floridablanca" className={INPUT_CLASSES} />
          </div>

          <div>
            <label htmlFor="completed_at" className={LABEL_CLASSES}>
              Fecha del trabajo
            </label>
            <input
              id="completed_at"
              type="date"
              value={completedAt ?? ''}
              onChange={(e) => setCompletedAt(e.target.value)}
              className={INPUT_CLASSES}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Cliente">
        <div>
          <label htmlFor="client_name" className={LABEL_CLASSES}>
            Nombre del cliente
          </label>
          <input
            id="client_name"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Conjunto Residencial Los Almendros"
            className={INPUT_CLASSES}
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={showClientName}
              onChange={(e) => setShowClientName(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-taelco-azul focus:ring-taelco-azul/30"
            />
            El cliente autorizó publicar su nombre
          </label>
          <p className={HELP_CLASSES}>Si no está marcada, se mostrará solo el sector y el municipio.</p>
        </div>
      </SectionCard>

      <SectionCard title="La historia">
        <div>
          <label htmlFor="problem" className={LABEL_CLASSES}>
            ¿Cuál era el problema?
          </label>
          <textarea
            id="problem"
            rows={3}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            className={`${INPUT_CLASSES} resize-y`}
          />
          <p className={HELP_CLASSES}>Qué tenían antes y qué no funcionaba. Una o dos frases.</p>
        </div>

        <div>
          <label htmlFor="solution" className={LABEL_CLASSES}>
            ¿Cómo se resolvió?
          </label>
          <textarea
            id="solution"
            rows={3}
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            className={`${INPUT_CLASSES} resize-y`}
          />
          <p className={HELP_CLASSES}>Qué se hizo y qué se logró. Una o dos frases.</p>
        </div>

        <div>
          <label htmlFor="equipment" className={LABEL_CLASSES}>
            Equipos instalados
          </label>
          <textarea
            id="equipment"
            rows={3}
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
            className={`${INPUT_CLASSES} resize-y`}
          />
          <p className={HELP_CLASSES}>Marcas y referencias. Ej: Motor BFT ARES BT A1000, 2 fotoceldas, 4 m de cremallera.</p>
        </div>
      </SectionCard>

      <SectionCard title="Servicios">
        <fieldset>
          <legend className={HELP_CLASSES + ' mb-3 mt-0'}>
            El proyecto aparece en &quot;Proyectos relacionados&quot; de cada servicio que marques. Puedes marcar varios.
          </legend>
          <div className="flex flex-wrap gap-3">
            {servicios.map((servicio) => (
              <label
                key={servicio.slug}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-taelco-azul/30 ${
                  services.includes(servicio.slug)
                    ? 'border-taelco-azul bg-taelco-azul/10 text-taelco-azul'
                    : 'border-slate-300 text-slate-600 hover:border-taelco-cian'
                }`}
              >
                <input
                  type="checkbox"
                  checked={services.includes(servicio.slug)}
                  onChange={() => toggleServicio(servicio.slug)}
                  className="h-4 w-4 rounded border-slate-300 text-taelco-azul focus:ring-taelco-azul/30"
                />
                {servicio.nombreCorto}
              </label>
            ))}
          </div>
        </fieldset>
      </SectionCard>

      <SectionCard title="Marcas">
        <div className="flex flex-wrap gap-3">
          {MARCAS.map((marca) => (
            <label
              key={marca.slug}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                brands.includes(marca.slug)
                  ? 'border-taelco-azul bg-taelco-azul/10 text-taelco-azul'
                  : 'border-slate-300 text-slate-600 hover:border-slate-400'
              }`}
            >
              <input type="checkbox" checked={brands.includes(marca.slug)} onChange={() => toggleBrand(marca.slug)} className="hidden" />
              {marca.nombre}
            </label>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Imágenes">
        <ImageUploader
          label="Foto de portada"
          required
          bucket="proyectos"
          carpeta={slug || 'proyecto'}
          onRemove={borrarDelBucket}
          value={coverUrl}
          onChange={setCoverUrl}
        />
        <ImageUploader
          label="Foto del 'antes'"
          helpText="Si tienes el antes, el contraste es lo más persuasivo."
          bucket="proyectos"
          carpeta={slug || 'proyecto'}
          onRemove={borrarDelBucket}
          value={beforeUrl}
          onChange={setBeforeUrl}
        />
        <ImageUploader
          label="Galería"
          multiple
          bucket="proyectos"
          carpeta={slug || 'proyecto'}
          onRemove={borrarDelBucket}
          value={galleryUrls}
          onChange={setGalleryUrls}
        />
      </SectionCard>

      <SectionCard title="Publicación">
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-taelco-azul focus:ring-taelco-azul/30"
            />
            Destacado en la página Nosotros
          </label>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-taelco-azul focus:ring-taelco-azul/30"
            />
            Activo
          </label>
        </div>

        <div className="w-32">
          <label htmlFor="sort_order" className={LABEL_CLASSES}>
            Orden
          </label>
          <input
            id="sort_order"
            type="number"
            step={1}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className={INPUT_CLASSES}
          />
        </div>
      </SectionCard>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-azul px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {esEdicion ? 'Guardar cambios' : 'Crear proyecto'}
        </button>

        {esEdicion && (
          <button
            type="button"
            onClick={handleEliminar}
            disabled={eliminando}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {eliminando ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
            Eliminar proyecto
          </button>
        )}
      </div>
    </form>
  )
}
