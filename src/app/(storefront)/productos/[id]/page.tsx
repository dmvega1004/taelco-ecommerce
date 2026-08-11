import { supabase } from '@/lib/supabase'
import AddToCartDetail from '@/components/ui/AddToCartDetail'
import ProductGallery from '@/components/ui/ProductGallery' // <-- NUEVO COMPONENTE
import ProductTabs from '@/components/ui/ProductTabs'       // <-- NUEVO COMPONENTE
import { notFound } from 'next/navigation'
import { ShieldCheck, Truck } from 'lucide-react'

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // 1. Buscamos el producto en Supabase usando el ID de la URL
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  // Si hay un error o no existe, mostramos la página de error 404
  if (error || !product) {
    notFound()
  }

  // Formateador de precio a Pesos Colombianos
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price)
  }

  // 2. Unimos la imagen principal (portada) con el arreglo de la galería
  // Usamos .filter(Boolean) para eliminar valores vacíos si el producto aún no tiene fotos en la galería
  const allImages = [product.image_url, ...(product.gallery_urls || [])].filter(Boolean)

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ========================================= */}
        {/* BLOQUE SUPERIOR: EMOCIONAL Y COMERCIAL    */}
        {/* ========================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 items-start">
          
          {/* Columna Izquierda: Galería de Imágenes Interactiva */}
          <ProductGallery images={allImages} />

          {/* Columna Derecha: Información de Venta */}
          <div className="flex flex-col justify-center h-full">
            <div className="mb-2">
              <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                {product.category || 'Motorización'}
              </span>
            </div>
            
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
              {product.name}
            </h1>
            
            {/* NUEVO: Breve Descripción debajo del nombre */}
            {product.short_description && (
              <p className="text-lg text-slate-600 mb-4 leading-relaxed">
                {product.short_description}
              </p>
            )}
            
            <p className="text-3xl font-bold text-blue-600 mb-6">
              {formatPrice(product.price)}
            </p>

            {/* Barra de Confianza Rápida */}
            <div className="flex flex-col gap-3 mb-8 bg-slate-50 p-4 rounded-lg border border-slate-100">
              <div className="flex items-center text-slate-600 gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Garantía directa de fábrica</span>
              </div>
              <div className="flex items-center text-slate-600 gap-3">
                <Truck className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Envío a nivel nacional</span>
              </div>
            </div>

            {/* Botón de Agregar al Carrito (Componente de Cliente) */}
            <div className="mt-auto">
              <AddToCartDetail product={product} />
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* BLOQUE INFERIOR: LA RAZÓN Y LA TÉCNICA    */}
        {/* ========================================= */}
        {/* Reemplazamos el bloque estático por tus nuevas tarjetas interactivas */}
        <ProductTabs product={product} />

      </div>
    </main>
  )
}