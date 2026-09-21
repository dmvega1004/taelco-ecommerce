import 'server-only'
import { Resend } from 'resend'

// ⚠️ EMAIL_FROM sigue siendo 'onboarding@resend.dev' hasta que TAELCO verifique su
// propio dominio en Resend. Con ese remitente, Resend solo entrega al correo dueño
// de la cuenta (NOTIFICATIONS_EMAIL) — por eso hoy solo hay avisos internos y la
// confirmación al cliente queda preparada pero apagada más abajo.
const REMITENTE = process.env.EMAIL_FROM ?? 'onboarding@resend.dev'

let cliente: Resend | null = null

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  if (!cliente) cliente = new Resend(apiKey)
  return cliente
}

export type LineaCorreo = { etiqueta: string; valor: string }

export type NotificacionInput = {
  asunto: string
  titulo: string
  lineas: LineaCorreo[]
  cta?: { texto: string; url: string }
}

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// HTML simple a propósito: sin imágenes externas ni CSS complejo, para que se vea
// bien tanto en Gmail como en un cliente de correo móvil.
function construirHtml({ titulo, lineas, cta }: NotificacionInput): string {
  const filas = lineas
    .map(
      (linea) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;font-size:13px;font-weight:600;width:35%;vertical-align:top;">${escaparHtml(linea.etiqueta)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#1E293B;font-size:14px;white-space:pre-line;">${escaparHtml(linea.valor)}</td>
        </tr>`
    )
    .join('')

  const boton = cta
    ? `<tr><td colspan="2" style="padding-top:24px;">
         <a href="${cta.url}" style="display:inline-block;background-color:#1E88E5;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;">${escaparHtml(cta.texto)}</a>
       </td></tr>`
    : ''

  return `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:0;background-color:#F8FAFC;font-family:Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #E2E8F0;">
            <tr>
              <td style="background-color:#1E293B;padding:20px 28px;">
                <span style="color:#82B2B8;font-weight:800;font-size:16px;letter-spacing:0.5px;">TAELCO</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 20px;color:#1E293B;font-size:19px;">${escaparHtml(titulo)}</h1>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${filas}
                  ${boton}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background-color:#F8FAFC;color:#94A3B8;font-size:11px;">
                Notificación automática del sitio TAELCO. No responder a este correo.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

function construirTexto({ titulo, lineas, cta }: NotificacionInput): string {
  const cuerpo = lineas.map((linea) => `${linea.etiqueta}: ${linea.valor}`).join('\n')
  const pie = cta ? `\n\n${cta.texto}: ${cta.url}` : ''
  return `TAELCO\n\n${titulo}\n\n${cuerpo}${pie}`
}

// CRÍTICO: esta función nunca debe hacer fallar la operación que la llama (crear un
// pedido, guardar una cotización...). Cualquier error de Resend o de red se registra
// y se traga aquí mismo; el llamador solo hace `await enviarNotificacion(...)`.
export async function enviarNotificacion(input: NotificacionInput): Promise<void> {
  try {
    const resend = getResend()
    const destinatario = process.env.NOTIFICATIONS_EMAIL

    if (!resend || !destinatario) {
      console.error('[Email]', 'enviarNotificacion', 'Falta RESEND_API_KEY o NOTIFICATIONS_EMAIL: no se envió el correo')
      return
    }

    const { error } = await resend.emails.send({
      from: REMITENTE,
      to: destinatario,
      subject: input.asunto,
      html: construirHtml(input),
      text: construirTexto(input),
    })

    if (error) console.error('[Email]', 'resend.emails.send', error)
  } catch (error) {
    console.error('[Email]', 'enviarNotificacion', error)
  }
}

// ---------------------------------------------------------------------
// Confirmación al cliente — preparada, sin activar
// ---------------------------------------------------------------------
// Se habilita cuando TAELCO tenga un dominio verificado en Resend: con
// 'onboarding@resend.dev' solo se puede enviar a NOTIFICATIONS_EMAIL, no al
// correo del cliente. Mientras tanto queda lista para descomentar y usar.
//
// export async function enviarConfirmacionCliente(destinatarioCliente: string, input: NotificacionInput): Promise<void> {
//   try {
//     const resend = getResend()
//     if (!resend) {
//       console.error('[Email]', 'enviarConfirmacionCliente', 'Falta RESEND_API_KEY: no se envió el correo')
//       return
//     }
//
//     const { error } = await resend.emails.send({
//       from: REMITENTE,
//       to: destinatarioCliente,
//       subject: input.asunto,
//       html: construirHtml(input),
//       text: construirTexto(input),
//     })
//
//     if (error) console.error('[Email]', 'resend.emails.send (cliente)', error)
//   } catch (error) {
//     console.error('[Email]', 'enviarConfirmacionCliente', error)
//   }
// }
