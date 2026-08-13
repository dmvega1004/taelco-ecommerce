import Image from 'next/image'
import Link from 'next/link'
import { formatCOP } from '@/lib/utils'
import type { Product } from '@/types/product'

export default function KitCardDark({ product }: { product: Product }) {
  return (
    <Link
      href={`/productos/${product.id}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      <div className="aspect-square bg-slate-100 relative">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-contain p-6"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300 font-medium text-center p-6">
            [ Foto del producto ]
          </div>
        )}
        <span className="absolute top-3 left-3 bg-taelco-cian text-white text-[10px] font-black uppercase px-2 py-1 rounded shadow-md">
          Kit Completo
        </span>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-taelco-carbon mb-2 leading-tight group-hover:text-taelco-azul transition-colors">
          {product.name}
        </h3>
        <p className="mt-auto text-2xl font-black text-slate-900">
          {product.quote_only ? 'Bajo cotización' : formatCOP(product.price)}
        </p>
      </div>
    </Link>
  )
}
