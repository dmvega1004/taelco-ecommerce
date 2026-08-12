import { supabase } from '../../lib/supabase'
import HeroCarousel from '@/components/ui/HeroCarousel'
import { Zap } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import TechnologiesSection from '@/components/ui/TechnologiesSection'
import type { Product } from '@/types/product'

export default async function StorefrontPage()
{
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .returns<Product[]>()

  if(error) {
    return <div 
    className="p-8 text-red-500">Error de conexión: {error.message}
    </div>
  }

  return (
    <main
    className="min-h-screen bg-slate-50">
      <HeroCarousel/>

        <section id="catalogo" className="max-w-7xl mx-auto px-4 md:px-8 py-16 w-full">
          <div className="mb-10 flex items-center justify-between">
            <h2 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
              <Zap className="text-blue-600" />
              Equipos Destacados
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products?.map((product)=>(
             <ProductCard key={product.id} product={product}/>
            ))}
          </div>
        </section>

        <TechnologiesSection/>

    </main>
  )
  
}