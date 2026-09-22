import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatFechaHora } from '@/lib/utils'
import { ESTADOS_MENSAJE } from '@/lib/admin-contacto'
import StatusSelect from '@/components/admin/StatusSelect'
import NotesEditor from '@/components/admin/NotesEditor'
import ContactActions from '@/components/admin/ContactActions'
import { actualizarEstadoMensaje, actualizarNotasMensaje } from '../actions'
import type { ContactMessage } from '@/types/admin'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  return { title: `Mensaje ${id} | Panel TAELCO` }
}

const OPCIONES_ESTADO = Object.entries(ESTADOS_MENSAJE).map(([value, info]) => ({ value, label: info.label }))

export default async function MensajeDetallePage({ params }: Props) {
  const { id } = await params
  const admin = getSupabaseAdmin()

  const { data: mensaje, error } = await admin.from('contact_messages').select('*').eq('id', id).maybeSingle<ContactMessage>()

  if (error) {
    console.error('[Supabase]', `admin mensaje ${id} contact_messages.select`, error)
    throw new Error('No se pudo consultar el mensaje')
  }

  if (!mensaje) notFound()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/mensajes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a mensajes
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-taelco-carbon">{mensaje.name}</h1>
          <p className="text-sm text-slate-500">{formatFechaHora(mensaje.created_at)}</p>
        </div>
      </div>

      <ContactActions nombre={mensaje.name} telefono={mensaje.phone} correo={mensaje.email} contexto="mensaje" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Mensaje</h2>
            <dl className="mb-4 grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Correo</dt>
                <dd className="mt-0.5 text-slate-800">{mensaje.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Teléfono</dt>
                <dd className="mt-0.5 text-slate-800">{mensaje.phone ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Asunto</dt>
                <dd className="mt-0.5 text-slate-800">{mensaje.subject ?? '—'}</dd>
              </div>
            </dl>
            <div className="border-t border-slate-100 pt-4">
              <p className="whitespace-pre-line text-sm text-slate-800">{mensaje.message}</p>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Notas internas</h2>
            <NotesEditor id={mensaje.id} value={mensaje.internal_notes ?? ''} action={actualizarNotasMensaje} />
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-taelco-carbon">Estado</h2>
            <StatusSelect
              id={mensaje.id}
              value={mensaje.status}
              options={OPCIONES_ESTADO}
              action={actualizarEstadoMensaje}
              confirmTemplate='¿Cambiar el estado de este mensaje a "{label}"?'
            />
          </section>
        </div>
      </div>
    </div>
  )
}
