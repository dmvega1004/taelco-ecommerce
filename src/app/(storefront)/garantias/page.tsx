import type { Metadata } from 'next'
import Link from 'next/link'
import { CONTACTO, whatsappUrl } from '@/lib/contacto'
import { SITE_URL } from '@/lib/site'
import LegalPage from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Garantías | TAELCO',
  description:
    'Conoce la política de garantías de TAELCO: plazos por tipo de equipo, qué cubre, qué no cubre y el procedimiento para hacerla efectiva.',
  alternates: { canonical: `${SITE_URL}/garantias` },
}

export default function GarantiasPage() {
  return (
    <LegalPage titulo="Política de Garantías" actualizado="Septiembre de 2026">
      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Garantía directa de fábrica</h2>
        <p className="leading-relaxed text-slate-600">
          Todos los productos que vendemos cuentan con garantía directa del fabricante contra defectos de fabricación.
          TAELCO actúa como distribuidor autorizado y gestiona la garantía ante la marca en tu nombre, así que no
          tienes que hacer ningún trámite adicional: nos escribes y nosotros coordinamos todo.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Garantía de la mano de obra</h2>
        <p className="leading-relaxed text-slate-600">
          Las instalaciones y reparaciones que realiza TAELCO tienen garantía de{' '}
          <strong className="text-slate-800">{CONTACTO.garantiaManoObraMeses} meses sobre la mano de obra</strong>. Es
          independiente de la garantía de fábrica: la de fábrica cubre los defectos del equipo y la de mano de obra cubre
          el trabajo que hicimos. Un equipo nuevo instalado por nosotros tiene las dos.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Plazos típicos por tipo de equipo</h2>
        <p className="mb-3 leading-relaxed text-slate-600">
          El plazo exacto depende de la marca y el modelo, y siempre queda indicado en la ficha del producto y en tu
          factura. Como referencia general:
        </p>
        <ul className="flex flex-col gap-2 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Motores y operadores de portones:</strong> entre 12 y 24 meses.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Tableros de control y tarjetas electrónicas:</strong> entre 12 y 18
            meses.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Equipos de control de acceso (biométricos, lectoras, cerraduras
            electrónicas):</strong> 12 meses.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Controles remotos, fotoceldas y accesorios:</strong> entre 3 y 6
            meses.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Qué cubre</h2>
        <ul className="flex flex-col gap-2 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">Fallas de fábrica en materiales, componentes o mano de obra.</li>
          <li className="list-disc leading-relaxed">
            Defectos que aparezcan bajo condiciones normales de uso, siguiendo las instrucciones del fabricante.
          </li>
          <li className="list-disc leading-relaxed">Reemplazo o reparación de la pieza defectuosa, según lo defina el fabricante.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Qué no cubre</h2>
        <ul className="flex flex-col gap-2 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">
            Uso indebido, negligencia, golpes, humedad o exposición a condiciones fuera de las especificaciones del
            equipo.
          </li>
          <li className="list-disc leading-relaxed">
            Instalación, configuración o reparación realizada por personal no autorizado por TAELCO o por el
            fabricante.
          </li>
          <li className="list-disc leading-relaxed">
            Daños eléctricos por falta de protecciones adecuadas (regulador de voltaje, polo a tierra o breaker
            dedicado), variaciones de la red eléctrica o descargas.
          </li>
          <li className="list-disc leading-relaxed">Desgaste normal por uso, y consumibles como baterías o controles perdidos.</li>
          <li className="list-disc leading-relaxed">
            Equipos con el número de serie alterado, removido o ilegible.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Cómo hacer efectiva la garantía</h2>
        <ol className="flex flex-col gap-2 pl-5 text-slate-600">
          <li className="list-decimal leading-relaxed">
            Escríbenos por{' '}
            <a
              href={whatsappUrl('Hola, quiero hacer efectiva la garantía de un equipo.')}
              data-origen="garantias"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-taelco-azul hover:underline"
            >
              WhatsApp
            </a>{' '}
            o por el <Link href="/contacto" className="font-semibold text-taelco-azul hover:underline">formulario de contacto</Link>, contándonos qué falla presenta el equipo.
          </li>
          <li className="list-decimal leading-relaxed">
            Ten a la mano tu número de pedido o factura y, si es posible, fotos o un video del problema.
          </li>
          <li className="list-decimal leading-relaxed">
            Un asesor evalúa el caso y te indica si aplica diagnóstico en sitio, envío del equipo, o si requiere
            revisión directa por el fabricante.
          </li>
          <li className="list-decimal leading-relaxed">
            Te mantenemos informado durante todo el proceso hasta la reparación, reemplazo o respuesta final.
          </li>
        </ol>
      </section>
    </LegalPage>
  )
}
