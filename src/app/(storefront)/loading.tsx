// Esqueleto genérico del storefront: encabezado de sección + grilla de tarjetas de producto
export default function StorefrontLoading() {
  return (
    <div
      className="min-h-screen bg-slate-50 py-12"
      role="status"
      aria-busy="true"
      aria-label="Cargando contenido"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
        {/* Encabezado de sección */}
        <div className="max-w-3xl mb-12">
          <div className="h-10 w-2/3 bg-slate-200 rounded-lg mb-4" />
          <div className="h-5 w-full bg-slate-200 rounded mb-2" />
          <div className="h-5 w-1/2 bg-slate-200 rounded" />
        </div>

        {/* Grilla de productos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col"
            >
              <div className="aspect-square bg-slate-100" />
              <div className="p-5 flex flex-col gap-3">
                <div className="h-3 w-1/3 bg-taelco-cian/20 rounded" />
                <div className="h-5 w-4/5 bg-slate-200 rounded" />
                <div className="h-7 w-2/5 bg-slate-200 rounded mt-2" />
                <div className="h-10 w-full bg-slate-200 rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  )
}
