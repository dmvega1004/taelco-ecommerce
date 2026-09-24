import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import ProductForm from '@/components/admin/ProductForm'

export const metadata: Metadata = {
  title: 'Nuevo producto | Panel TAELCO',
}

export default function NuevoProductoPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/productos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a productos
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-taelco-carbon">Nuevo producto</h1>
      </div>

      <ProductForm />
    </div>
  )
}
