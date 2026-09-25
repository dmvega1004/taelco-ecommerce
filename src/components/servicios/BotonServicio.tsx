import Link from 'next/link'
import { ArrowRight, ClipboardList, MessageCircle, Phone } from 'lucide-react'
import { CONTACTO, whatsappUrl } from '@/lib/contacto'
import { hrefFormularioContacto, type BotonServicio as Boton } from '@/lib/servicios'

export type EstiloBoton = 'primario' | 'secundario' | 'claro' | 'emergencia'

const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taelco-cian'

export const CLASES_BOTON: Record<EstiloBoton, string> = {
  primario: `inline-flex items-center justify-center gap-2 rounded-lg bg-taelco-azul px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover ${FOCO}`,
  secundario: `inline-flex items-center justify-center gap-2 rounded-lg border-2 border-slate-200 bg-white px-6 py-3 text-sm font-bold text-taelco-carbon transition-colors hover:border-taelco-cian hover:text-taelco-cian-dark ${FOCO}`,
  // Sobre bandas carbón
  // Emergencia sobre fondo carbón: destaca por contraste, sin rojo
  emergencia: `inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-taelco-carbon ring-2 ring-taelco-cian/60 transition-colors hover:bg-taelco-cian hover:text-taelco-carbon ${FOCO}`,
  claro: `inline-flex items-center justify-center gap-2 rounded-lg border-2 border-white/70 px-6 py-3 text-sm font-bold text-white transition-colors hover:border-taelco-cian hover:text-taelco-cian ${FOCO}`,
}

// Botón de llamada a la acción de un servicio. WhatsApp y teléfono llevan data-origen para el
// evento de analítica; el formulario abre /contacto con el asunto preseleccionado.
export default function BotonServicio({
  boton,
  mensajePorDefecto,
  estilo = 'primario',
  sufijoOrigen = '',
}: {
  boton: Boton
  mensajePorDefecto?: string
  estilo?: EstiloBoton
  // Distingue el mismo botón en dos lugares de la página (p. ej. "_cierre" en la banda final)
  sufijoOrigen?: string
}) {
  const clases = CLASES_BOTON[estilo]

  switch (boton.tipo) {
    case 'whatsapp':
      return (
        <a
          href={whatsappUrl(boton.mensaje ?? mensajePorDefecto)}
          data-origen={`${boton.origen}${sufijoOrigen}`}
          target="_blank"
          rel="noopener noreferrer"
          className={clases}
        >
          <MessageCircle size={18} aria-hidden="true" />
          {boton.texto}
        </a>
      )
    case 'telefono':
      return (
        <a href={`tel:+${CONTACTO.telefonoRaw}`} data-origen={`${boton.origen}${sufijoOrigen}`} className={clases}>
          <Phone size={18} aria-hidden="true" />
          {boton.texto}
          <span className="sr-only"> al {CONTACTO.telefono}</span>
        </a>
      )
    case 'formulario':
      return (
        <Link href={hrefFormularioContacto(boton.asunto)} className={clases}>
          <ClipboardList size={18} aria-hidden="true" />
          {boton.texto}
        </Link>
      )
    case 'enlace':
      return (
        <Link href={boton.href} className={clases}>
          {boton.texto}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )
  }
}
