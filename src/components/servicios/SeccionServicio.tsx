import Link from 'next/link'
import { ArrowRight, Check, Clock } from 'lucide-react'
import { MARCAS } from '@/lib/marcas'
import type { SeccionServicio as Seccion } from '@/lib/servicios'
import BotonServicio from '@/components/servicios/BotonServicio'
import ContratoMantenimiento from '@/components/servicios/ContratoMantenimiento'
import ProcesoFotos from '@/components/servicios/ProcesoFotos'
import FieldGallery from '@/components/ui/FieldGallery'
import MarcaLogo from '@/components/store/MarcaLogo'

const H2 = 'mb-6 text-2xl font-extrabold text-taelco-carbon md:text-3xl'
const ENLACE =
  'inline-flex items-center gap-1.5 font-bold text-taelco-azul transition-colors hover:text-taelco-cian-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taelco-cian'

// Contenido de una sección de /servicios/[slug]; el contenedor y el fondo los pone la página
export default function SeccionServicio({ seccion, origen }: { seccion: Seccion; origen: string }) {
  switch (seccion.tipo) {
    case 'lista':
      return (
        <div>
          <h2 className={H2}>{seccion.titulo}</h2>
          {seccion.intro && <p className="-mt-2 mb-6 max-w-3xl text-lg leading-relaxed text-slate-600">{seccion.intro}</p>}
          <ul className="grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">
            {seccion.items.map((item) => (
              <li key={item} className="flex gap-3 text-slate-700 leading-relaxed">
                <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-taelco-cian/15">
                  <Check size={14} aria-hidden="true" className="text-taelco-cian-dark" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          {seccion.nota && <p className="mt-6 max-w-3xl text-slate-600 leading-relaxed">{seccion.nota}</p>}
        </div>
      )

    case 'partes':
      return (
        <div>
          <h2 className={H2}>{seccion.titulo}</h2>
          {seccion.intro && <p className="-mt-2 mb-6 max-w-3xl text-lg leading-relaxed text-slate-600">{seccion.intro}</p>}
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {seccion.items.map((item) => (
              <li key={item.titulo} className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="leading-relaxed text-slate-600">
                  <strong className="text-taelco-carbon">{item.titulo}:</strong> {item.texto}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )

    case 'etiquetas':
      return (
        <div>
          <h2 className={H2}>{seccion.titulo}</h2>
          <ul className="flex flex-wrap gap-3">
            {seccion.items.map((item) => (
              <li key={item} className="rounded-full border border-taelco-cian/40 bg-taelco-cian/10 px-4 py-2 text-sm font-semibold text-taelco-carbon">
                {item}
              </li>
            ))}
          </ul>
          {seccion.nota && <p className="mt-5 max-w-3xl text-slate-600 leading-relaxed">{seccion.nota}</p>}
        </div>
      )

    case 'texto':
      return (
        <div className="max-w-3xl">
          <h2 className={H2}>{seccion.titulo}</h2>
          {seccion.parrafos.map((parrafo) => (
            <p key={parrafo} className="mb-4 text-lg leading-relaxed text-slate-600">
              {parrafo}
            </p>
          ))}
          {seccion.enlace && (
            <Link href={seccion.enlace.href} className={ENLACE}>
              {seccion.enlace.texto}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      )

    case 'pasos':
      return (
        <div>
          <h2 className={H2}>{seccion.titulo}</h2>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {seccion.pasos.map((paso, indice) => (
              <li key={paso} className="rounded-2xl border border-slate-200 bg-white p-5">
                <span aria-hidden="true" className="mb-3 block text-2xl font-black text-taelco-cian-dark">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <span className="sr-only">Paso {indice + 1}: </span>
                <p className="text-sm font-semibold leading-relaxed text-taelco-carbon">{paso}</p>
              </li>
            ))}
          </ol>
        </div>
      )

    case 'proceso-fotos':
      return (
        <div>
          <h2 className={H2}>{seccion.titulo}</h2>
          <div className="max-w-3xl pl-4">
            <ProcesoFotos pasos={seccion.pasos} />
          </div>
        </div>
      )

    case 'emergencia':
      return (
        <div className="rounded-2xl bg-taelco-carbon p-8 text-white md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-4">
              <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-taelco-cian/20">
                <Clock size={24} aria-hidden="true" className="text-taelco-cian" />
              </span>
              <div>
                <h2 className="mb-2 text-2xl font-extrabold">{seccion.titulo}</h2>
                <p className="max-w-xl leading-relaxed text-slate-300">{seccion.texto}</p>
              </div>
            </div>
            <BotonServicio boton={{ tipo: 'whatsapp', ...seccion.boton }} estilo="emergencia" />
          </div>
        </div>
      )

    case 'contrato':
      return <ContratoMantenimiento variante={seccion.variante} origen={`${origen}_contrato`} />

    case 'marcas':
      return (
        <div>
          <h2 className={H2}>{seccion.titulo}</h2>
          <ul className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {MARCAS.map((marca) => (
              <li key={marca.slug}>
                <Link
                  href={`/marcas/${marca.slug}`}
                  className="relative flex h-24 items-center justify-center rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-taelco-cian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taelco-cian"
                >
                  <span className="relative h-full w-full">
                    <MarcaLogo src={marca.logo} nombre={marca.nombre} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={seccion.enlace.href} className={ENLACE}>
            {seccion.enlace.texto}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )

    case 'galeria':
      return (
        <div>
          <h2 className={H2}>{seccion.titulo}</h2>
          <FieldGallery fotos={seccion.fotos} />
        </div>
      )
  }
}
