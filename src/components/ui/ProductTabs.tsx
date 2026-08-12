'use client'
import { useState } from 'react'
import { FileText, Download } from 'lucide-react'
import type { Product, ProductVariant } from '@/types/product'

type ProductTabsProps = {
  product: Product
  selectedVariant?: ProductVariant | null
}

export default function ProductTabs({ product, selectedVariant }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState('descripcion')

  const documentos = product.documents ?? []
  const especificacionesVariante = selectedVariant?.specifications ?? null

  const tabs = [
    { id: 'descripcion', label: 'DESCRIPCIÓN' },
    { id: 'especificaciones', label: 'ESPECIFICACIONES TÉCNICAS' },
    { id: 'caracteristicas', label: 'CARACTERÍSTICAS' },
    { id: 'tecnologias', label: 'TECNOLOGÍAS' },
    ...(documentos.length > 0 ? [{ id: 'descargas', label: 'DESCARGAS' }] : []),
  ]

  return (
    <div className="mt-16">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-8 py-4 text-sm font-bold tracking-wider transition-colors border-b-2 ${
              activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-b-xl rounded-tr-xl p-8 whitespace-pre-line text-slate-700 leading-loose shadow-sm text-base">
        {activeTab === 'descripcion' && <p>{product.description}</p>}

        {activeTab === 'especificaciones' && (
          <div className="flex flex-col gap-8">
            {especificacionesVariante && Object.keys(especificacionesVariante).length > 0 && (
              <div>
                <p className="font-semibold text-slate-900 text-lg mb-3">
                  Especificaciones del modelo {selectedVariant?.name}
                </p>
                <div className="overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-sm">
                    <tbody>
                      {Object.entries(especificacionesVariante).map(([clave, valor], idx) => (
                        <tr key={clave} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                          <td className="px-4 py-2.5 font-semibold text-slate-600 w-1/3 align-top">
                            {clave}
                          </td>
                          <td className="px-4 py-2.5 text-slate-800">{valor}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div>
              {product.has_variants && (
                <p className="font-semibold text-slate-900 text-lg mb-3">
                  Especificaciones generales de la serie
                </p>
              )}
              <p>{product.specifications || 'No disponible'}</p>
            </div>
          </div>
        )}

        {activeTab === 'caracteristicas' && (
          <div>
            <p className="font-semibold text-slate-900 text-lg mb-2">Características Principales:</p>
            <p>{product.features}</p>
            <p className="font-semibold text-slate-900 text-lg mt-8 mb-2">El equipo incluye:</p>
            <p>{product.includes}</p>
          </div>
        )}

        {activeTab === 'tecnologias' && <p>{product.technologies}</p>}

        {activeTab === 'descargas' && (
          <div className="flex flex-col gap-3">
            {documentos.map((doc) => (
              <div
                key={doc.url}
                className="flex items-center gap-4 border border-slate-200 rounded-lg p-4 hover:border-taelco-azul/40 transition-colors"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-taelco-azul/10 flex items-center justify-center">
                  <FileText size={20} className="text-taelco-azul" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate">{doc.nombre}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {[doc.tipo, doc.peso, doc.paginas ? `${doc.paginas} páginas` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="flex-shrink-0 inline-flex items-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
                >
                  <Download size={16} />
                  Descargar
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
