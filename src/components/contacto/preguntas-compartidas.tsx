import { CONTACTO } from '@/lib/contacto'
import { formatCOP } from '@/lib/utils'
import type { PreguntaFrecuente } from '@/components/contacto/PreguntasFrecuentes'

// Preguntas frecuentes que aparecen igual en /contacto y en /servicios
const listaEs = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })

export const PREGUNTA_EMERGENCIAS: PreguntaFrecuente = {
  pregunta: '¿Atienden emergencias?',
  respuesta: (
    <p>
      Sí. Cuando un portón o una puerta automática deja de funcionar, atendemos el mismo día según la disponibilidad
      del equipo técnico y el tipo de emergencia. Lo más rápido es escribirnos por WhatsApp.
    </p>
  ),
}

export const PREGUNTA_VISITA_TECNICA: PreguntaFrecuente = {
  pregunta: '¿Cuánto cuesta la visita técnica?',
  respuesta: (
    <p>
      En el área metropolitana de {CONTACTO.municipio} ({listaEs.format(CONTACTO.areaServida)}) cuesta{' '}
      {formatCOP(CONTACTO.visitaTecnicaValor)}. Si aceptas la cotización, ese valor se descuenta del total del trabajo.
    </p>
  ),
}

export const PREGUNTA_FRECUENCIA_MANTENIMIENTO: PreguntaFrecuente = {
  pregunta: '¿Cada cuánto se debe hacer mantenimiento?',
  respuesta: (
    <p>
      Recomendamos cada tres meses. Si el equipo tiene uso intenso, como un portón de conjunto con alto tráfico, puede
      ser mensual; si el uso es bajo, cada seis meses. La frecuencia se define en el contrato de mantenimiento.
    </p>
  ),
}

export const PREGUNTA_FORMAS_PAGO: PreguntaFrecuente = {
  pregunta: '¿Qué formas de pago aceptan?',
  respuesta: <p>{listaEs.format(CONTACTO.formasPago.map((forma, i) => (i === 0 ? forma : forma.toLowerCase())))}.</p>,
}
