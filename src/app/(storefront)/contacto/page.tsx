import type { Metadata } from 'next'
import { Phone, MessageCircle, Mail, MapPin, Clock } from 'lucide-react'
import { CONTACTO, whatsappUrl } from '@/lib/contacto'
import { SITE_URL } from '@/lib/site'
import ContactForm from '@/components/contacto/ContactForm'

export const metadata: Metadata = {
  title: 'Contacto | TAELCO',
  description:
    'Escríbenos para resolver dudas sobre nuestros productos, soporte técnico o cotizaciones de instalación. Te respondemos en menos de 24 horas hábiles.',
  alternates: { canonical: `${SITE_URL}/contacto` },
}

export default function ContactoPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Contáctanos</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-500">
            Cuéntanos qué necesitas y un asesor de TAELCO te responde en menos de 24 horas hábiles.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          {/* ── COLUMNA IZQUIERDA: Formulario ── */}
          <div className="lg:col-span-2">
            <ContactForm />
          </div>

          {/* ── COLUMNA DERECHA: Datos de contacto ── */}
          <aside className="flex flex-col gap-6 lg:col-span-1">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 border-b border-slate-100 pb-4 text-lg font-bold text-taelco-carbon">
                Datos de contacto
              </h2>
              <ul className="flex flex-col gap-4 text-sm text-slate-600">
                <li className="flex items-center gap-3">
                  <Phone size={18} className="flex-shrink-0 text-taelco-cian-dark" />
                  <a href={`tel:+${CONTACTO.telefonoRaw}`} className="hover:text-taelco-azul transition-colors">
                    {CONTACTO.telefono}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <MessageCircle size={18} className="flex-shrink-0 text-taelco-cian-dark" />
                  <a
                    href={whatsappUrl('Hola, quiero más información sobre sus productos.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-taelco-azul transition-colors"
                  >
                    WhatsApp
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={18} className="flex-shrink-0 text-taelco-cian-dark" />
                  <a href={`mailto:${CONTACTO.correo}`} className="hover:text-taelco-azul transition-colors">
                    {CONTACTO.correo}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                  <span>
                    {CONTACTO.ciudad} — {CONTACTO.pais}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                  <span>
                    Lunes a viernes de 8:00 a.m. a 6:00 p.m.
                    <br />
                    Sábados de 8:00 a.m. a 12:00 m.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-taelco-cian bg-taelco-cian/15 p-5">
              <p className="text-sm font-semibold leading-relaxed text-taelco-cian-dark">
                ¿Es urgente? Escríbenos por WhatsApp y te respondemos de inmediato.
              </p>
              <a
                href={whatsappUrl('Hola, tengo una solicitud urgente.')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-taelco-cian-dark transition-colors hover:text-taelco-carbon"
              >
                <MessageCircle size={16} />
                Escribir por WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
