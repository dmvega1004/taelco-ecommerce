import type { LucideIcon } from 'lucide-react'
import { CalendarClock, Camera, Clock, FileSignature, LifeBuoy, ListOrdered, ShieldAlert } from 'lucide-react'
import { CONTACTO, enLetras } from '@/lib/contacto'
import BotonServicio from '@/components/servicios/BotonServicio'

const { visitasEmergenciaIncluidas: VISITAS, horasHabilesRespuesta: HORAS } = CONTACTO.contratoMantenimiento

// "Dos visitas": la cifra se escribe en letras al inicio de la frase
const VISITAS_TEXTO = enLetras(VISITAS)
const VISITAS_MAYUSCULA = `${VISITAS_TEXTO.charAt(0).toUpperCase()}${VISITAS_TEXTO.slice(1)}`

const CONDICIONES: { icono: LucideIcon; texto: string }[] = [
  { icono: CalendarClock, texto: 'Visitas programadas con la frecuencia que se defina según el uso del equipo.' },
  { icono: ListOrdered, texto: 'Prioridad en la atención de fallas.' },
  {
    icono: LifeBuoy,
    texto: `${VISITAS_MAYUSCULA} visitas técnicas de emergencia sin costo de mano de obra durante la vigencia del contrato.`,
  },
  { icono: Clock, texto: `El técnico llega al sitio en un plazo máximo de ${HORAS} horas hábiles desde que recibimos el reporte.` },
  {
    icono: ShieldAlert,
    texto:
      'Si la falla impide por completo la operación del portón o pone en riesgo a personas o vehículos, la atención es inmediata y prioritaria.',
  },
  {
    icono: Camera,
    texto:
      'Si en la visita encontramos un repuesto dañado, te enviamos un informe con fotos y la cotización del cambio. Los repuestos no están incluidos en el contrato.',
  },
]

// Las dos cifras del contrato, destacadas
function Cifras() {
  const tarjeta = 'flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-6'
  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className={tarjeta}>
        <dt className="text-sm font-semibold text-slate-600">visitas de emergencia incluidas</dt>
        <dd className="order-first text-5xl font-black text-taelco-azul">{VISITAS}</dd>
      </div>
      <div className={tarjeta}>
        <dt className="text-sm font-semibold text-slate-600">horas hábiles máximo para tener el técnico en sitio</dt>
        <dd className="order-first text-5xl font-black text-taelco-azul">{HORAS}</dd>
      </div>
    </dl>
  )
}

// Condiciones del contrato de mantenimiento. "completo": bloque de sección con beneficios, cifras y
// botones (/servicios y Mantenimiento preventivo). "recuadro": aviso breve para Reparación.
export default function ContratoMantenimiento({
  variante = 'completo',
  origen,
}: {
  variante?: 'completo' | 'recuadro'
  origen: string
}) {
  if (variante === 'recuadro') {
    return (
      <aside aria-label="Clientes con contrato de mantenimiento" className="rounded-2xl border border-taelco-cian/40 bg-taelco-cian/10 p-6 md:p-8">
        <div className="flex gap-4">
          <FileSignature size={28} aria-hidden="true" className="mt-1 flex-shrink-0 text-taelco-cian-dark" />
          <p className="text-slate-700 leading-relaxed">
            <strong className="text-taelco-carbon">¿Tienes contrato de mantenimiento con nosotros?</strong> Tu atención es
            prioritaria: el técnico llega en <strong className="text-taelco-carbon">máximo {HORAS} horas hábiles</strong>, y de
            inmediato si el portón no opera o hay riesgo para personas o vehículos. Tu contrato incluye{' '}
            <strong className="text-taelco-carbon">{VISITAS_TEXTO} visitas de emergencia</strong> sin costo de mano de obra.
          </p>
        </div>
      </aside>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start">
      <div>
        <span className="mb-4 inline-block rounded-full bg-taelco-cian/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-taelco-cian-dark">
          Conjuntos y empresas
        </span>
        <h2 className="mb-6 text-3xl font-extrabold leading-tight text-taelco-carbon md:text-4xl">Mantenimiento por contrato</h2>
        <p className="mb-8 text-lg leading-relaxed text-slate-600">
          Para conjuntos residenciales, empresas y centros comerciales ofrecemos contratos de mantenimiento con visitas
          programadas. La frecuencia se define según el uso del equipo: recomendamos cada tres meses; mensual si el tráfico
          es alto y semestral si el uso es bajo.
        </p>
        <Cifras />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <BotonServicio
            boton={{
              tipo: 'whatsapp',
              texto: 'Solicitar propuesta de mantenimiento',
              mensaje: 'Hola, quiero una propuesta de contrato de mantenimiento.',
              origen,
            }}
          />
          <BotonServicio
            boton={{ tipo: 'formulario', texto: 'Propuesta para mi conjunto o empresa', asunto: 'Contrato de mantenimiento' }}
            estilo="secundario"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
        <h3 className="mb-6 text-lg font-bold text-taelco-carbon">Condiciones del contrato</h3>
        <ul className="flex flex-col gap-5">
          {CONDICIONES.map(({ icono: Icono, texto }) => (
            <li key={texto} className="flex gap-4">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-taelco-cian/15">
                <Icono size={20} aria-hidden="true" className="text-taelco-cian-dark" />
              </span>
              <p className="pt-2 text-sm leading-relaxed text-slate-700">{texto}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">Las condiciones exactas quedan escritas en cada contrato.</p>
      </div>
    </div>
  )
}
