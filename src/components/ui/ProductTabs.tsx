'use client'
import { useState } from 'react'
import type { Product } from '@/types/product'

export default function ProductTabs({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState('descripcion')

  const tabs = [
    { id: 'descripcion', label: 'DESCRIPCIÓN' },
    { id: 'especificaciones', label: 'ESPECIFICACIONES TÉCNICAS' },
    { id: 'caracteristicas', label: 'CARACTERÍSTICAS' },
    { id: 'tecnologias', label: 'TECNOLOGÍAS' },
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
        {activeTab === 'especificaciones' && <p>{product.specifications || 'No disponible'}</p>}
        {activeTab === 'caracteristicas' && (
          <div>
            <p className="font-semibold text-slate-900 text-lg mb-2">Características Principales:</p>
            <p>{product.features}</p>
            <p className="font-semibold text-slate-900 text-lg mt-8 mb-2">El equipo incluye:</p>
            <p>{product.includes}</p>
          </div>
        )}
        {activeTab === 'tecnologias' && <p>{product.technologies}</p>}
      </div>
    </div>
  )
}