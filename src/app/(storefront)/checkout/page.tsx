import type { Metadata } from 'next'
import CheckoutForm from '@/components/checkout/CheckoutForm'

export const metadata: Metadata = {
  title: 'Finalizar pedido | TAELCO',
  robots: { index: false, follow: false },
}

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Finalizar pedido</h1>
          <p className="text-slate-500 mt-1 text-sm">
            Completa tus datos para registrar el pedido. Pagas solo los productos; el flete se cotiza aparte.
          </p>
        </div>

        <CheckoutForm />
      </div>
    </main>
  )
}
