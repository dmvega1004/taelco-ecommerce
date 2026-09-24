import type { Metadata } from 'next'
import Link from 'next/link'
import { whatsappUrl } from '@/lib/contacto'
import { SITE_URL } from '@/lib/site'
import LegalPage from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Envíos y Devoluciones | TAELCO',
  description:
    'Cómo funciona el envío de tus productos, cómo se cotiza el flete y cuáles son las condiciones de devolución, incluido el derecho de retracto del Estatuto del Consumidor.',
  alternates: { canonical: `${SITE_URL}/envios-devoluciones` },
}

export default function EnviosDevolucionesPage() {
  return (
    <LegalPage titulo="Envíos y Devoluciones" actualizado="Septiembre de 2026">
      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Cómo funciona el envío</h2>
        <p className="mb-3 leading-relaxed text-slate-600">
          Cuando compras en línea, pagas únicamente el valor de los productos. El flete se cotiza aparte, según el
          peso, el volumen y el destino del pedido, porque nuestros equipos varían mucho en tamaño y no sería justo
          cobrarle a todos un envío igual.
        </p>
        <p className="leading-relaxed text-slate-600">
          Después de confirmar tu pedido, un asesor te contacta para coordinar el pago del flete antes del despacho.
          Si estás en el área metropolitana de Bucaramanga (Bucaramanga, Floridablanca, Piedecuesta o Girón), también
          te ofrecemos la posibilidad de coordinar instalación profesional junto con la entrega.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Tiempos de entrega</h2>
        <p className="leading-relaxed text-slate-600">
          La entrega estimada es de 3 a 5 días hábiles después de confirmado el pago, dependiendo de la disponibilidad
          del equipo y del destino. Si hay algún imprevisto que retrase tu pedido, te avisamos antes de que se cumpla
          el plazo.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Derecho de retracto</h2>
        <p className="mb-3 leading-relaxed text-slate-600">
          Como toda compra hecha por internet en Colombia, tu pedido está protegido por el derecho de retracto que
          establece el Estatuto del Consumidor (Ley 1480 de 2011). Esto significa que tienes hasta{' '}
          <strong className="text-slate-800">5 días hábiles</strong> contados desde que recibes el producto para
          arrepentirte de la compra, sin tener que dar ninguna justificación.
        </p>
        <p className="leading-relaxed text-slate-600">
          Para ejercerlo, solo tienes que avisarnos dentro de ese plazo y devolver el producto en las condiciones
          indicadas abajo. Te reembolsamos el valor pagado por el producto; el costo del envío de la devolución corre
          por cuenta del cliente, salvo que la devolución se deba a un error nuestro o a un producto defectuoso.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Condiciones para devolver un equipo</h2>
        <ul className="flex flex-col gap-2 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">
            El equipo debe estar en las mismas condiciones en que fue entregado: sin instalar, sin señales de uso y
            con su empaque, accesorios y manuales originales.
          </li>
          <li className="list-disc leading-relaxed">
            Si el equipo ya fue instalado o presenta señales de manipulación, la devolución se evalúa caso por caso,
            ya que puede implicar un costo de reacondicionamiento.
          </li>
          <li className="list-disc leading-relaxed">
            Los equipos técnicos que requieran instalación especializada (motores, tableros de control, sistemas de
            acceso) deben devolverse antes de iniciar su instalación para conservar el derecho de retracto completo.
          </li>
          <li className="list-disc leading-relaxed">
            Si el producto llega defectuoso o distinto a lo pedido, la garantía y el cambio corren por cuenta de
            TAELCO, incluido el flete de la devolución.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Cómo iniciar una devolución</h2>
        <p className="leading-relaxed text-slate-600">
          Escríbenos por{' '}
          <a
            href={whatsappUrl('Hola, quiero iniciar una devolución.')}
            data-origen="envios_devoluciones"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-taelco-azul hover:underline"
          >
            WhatsApp
          </a>{' '}
          o por el <Link href="/contacto" className="font-semibold text-taelco-azul hover:underline">formulario de contacto</Link>, indicando tu número de pedido y el motivo. Un asesor te
          guía en todo el proceso, incluida la recolección del equipo cuando aplique.
        </p>
      </section>
    </LegalPage>
  )
}
