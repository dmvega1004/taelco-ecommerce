import 'server-only'
import { Resend } from 'resend'
import { CONTACTO } from '@/lib/contacto'
import { SITE_URL } from '@/lib/site'
import { formatCOP } from '@/lib/utils'

// Remitente del dominio verificado en Resend (taelcosystems.com)
const REMITENTE = process.env.EMAIL_FROM ?? 'onboarding@resend.dev'

let cliente: Resend | null = null

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  if (!cliente) cliente = new Resend(apiKey)
  return cliente
}

// NOTIFICATIONS_EMAIL admite varias direcciones separadas por coma. Resend espera un
// arreglo: un único texto con comas hace que rechace el envío.
function destinatariosInternos(): string[] {
  return (process.env.NOTIFICATIONS_EMAIL ?? '')
    .split(',')
    .map((correo) => correo.trim())
    .filter(Boolean)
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

function botonHtml(texto: string, url: string): string {
  return `<a href="${escaparHtml(url)}" style="display:inline-block;background-color:#1E88E5;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;">${escaparHtml(texto)}</a>`
}

// HTML simple a propósito: tablas, estilos en línea y sin imágenes externas, para que
// se vea bien tanto en Gmail como en un cliente de correo móvil.
function plantillaHtml(titulo: string, cuerpo: string, pie: string): string {
  return `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:0;background-color:#F8FAFC;font-family:Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
      <tr>
        <td align="center" style="padding:0 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #E2E8F0;">
            <tr>
              <td style="background-color:#1E293B;padding:20px 28px;">
                <span style="color:#82B2B8;font-weight:800;font-size:16px;letter-spacing:0.5px;">TAELCO</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 20px;color:#1E293B;font-size:19px;">${escaparHtml(titulo)}</h1>
                ${cuerpo}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background-color:#F8FAFC;color:#94A3B8;font-size:12px;line-height:1.6;">
                ${pie}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

// ---------------------------------------------------------------------
// Avisos internos (equipo TAELCO)
// ---------------------------------------------------------------------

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

  const boton = cta ? `<tr><td colspan="2" style="padding-top:24px;">${botonHtml(cta.texto, cta.url)}</td></tr>` : ''

  return plantillaHtml(
    titulo,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${filas}${boton}</table>`,
    'Notificación automática del sitio TAELCO. No responder a este correo.'
  )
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
    const destinatarios = destinatariosInternos()

    if (!resend || destinatarios.length === 0) {
      console.error('[Email]', 'enviarNotificacion', 'Falta RESEND_API_KEY o NOTIFICATIONS_EMAIL: no se envió el correo')
      return
    }

    const { error } = await resend.emails.send({
      from: REMITENTE,
      to: destinatarios,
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
// Correos al cliente
// ---------------------------------------------------------------------

export type CorreoCliente = { asunto: string; html: string; texto: string }

const COMPROMISO_RESPUESTA = 'Te responderemos en menos de 24 horas hábiles.'

const PIE_CLIENTE_HTML = `
  <strong style="color:#64748B;">TAELCO</strong><br>
  Teléfono: <a href="tel:+${CONTACTO.telefonoRaw}" style="color:#1E88E5;text-decoration:none;">${escaparHtml(CONTACTO.telefono)}</a><br>
  WhatsApp: <a href="${CONTACTO.whatsapp}" style="color:#1E88E5;text-decoration:none;">${escaparHtml(CONTACTO.telefono)}</a><br>
  Correo: <a href="mailto:${escaparHtml(CONTACTO.correo)}" style="color:#1E88E5;text-decoration:none;">${escaparHtml(CONTACTO.correo)}</a><br>
  ${escaparHtml(CONTACTO.ciudad)}, ${escaparHtml(CONTACTO.pais)}`

const PIE_CLIENTE_TEXTO = [
  'TAELCO',
  `Teléfono: ${CONTACTO.telefono}`,
  `WhatsApp: ${CONTACTO.whatsapp}`,
  `Correo: ${CONTACTO.correo}`,
  `${CONTACTO.ciudad}, ${CONTACTO.pais}`,
].join('\n')

const parrafo = (html: string) => `<p style="margin:0 0 16px;color:#334155;font-size:14px;line-height:1.6;">${html}</p>`

const subtitulo = (texto: string) =>
  `<h2 style="margin:24px 0 8px;color:#1E293B;font-size:15px;">${escaparHtml(texto)}</h2>`

function correoCliente(asunto: string, titulo: string, cuerpoHtml: string, cuerpoTexto: string): CorreoCliente {
  return {
    asunto,
    html: plantillaHtml(titulo, cuerpoHtml, PIE_CLIENTE_HTML),
    texto: `TAELCO\n\n${titulo}\n\n${cuerpoTexto}\n\n--\n${PIE_CLIENTE_TEXTO}`,
  }
}

export type LineaPedidoCorreo = {
  nombre: string
  modelo: string | null
  cantidad: number
  precioUnitario: number
}

export type PedidoCorreo = {
  nombreCliente: string
  numeroPedido: string
  token: string
  lineas: LineaPedidoCorreo[]
  subtotal: number
}

const NOTA_ENVIO =
  'El valor del envío se cotiza aparte según peso, volumen y destino. Te contactaremos para confirmarlo antes del despacho.'

export function correoConfirmacionPedido(pedido: PedidoCorreo): CorreoCliente {
  const urlPedido = `${SITE_URL}/checkout/confirmacion/${encodeURIComponent(pedido.numeroPedido)}?t=${encodeURIComponent(pedido.token)}`
  const celda = 'padding:10px 6px;border-bottom:1px solid #E2E8F0;font-size:13px;color:#1E293B;vertical-align:top;'
  const encabezado = 'padding:8px 6px;border-bottom:2px solid #E2E8F0;font-size:12px;color:#64748B;text-align:left;'

  const filas = pedido.lineas
    .map(
      (linea) => `
        <tr>
          <td style="${celda}">${escaparHtml(linea.nombre)}${
            linea.modelo ? `<br><span style="color:#64748B;font-size:12px;">Modelo: ${escaparHtml(linea.modelo)}</span>` : ''
          }</td>
          <td style="${celda}text-align:center;">${linea.cantidad}</td>
          <td style="${celda}text-align:right;white-space:nowrap;">${formatCOP(linea.precioUnitario)}</td>
          <td style="${celda}text-align:right;white-space:nowrap;">${formatCOP(linea.precioUnitario * linea.cantidad)}</td>
        </tr>`
    )
    .join('')

  const html = `
    ${parrafo(`Hola ${escaparHtml(pedido.nombreCliente)},`)}
    ${parrafo('Recibimos tu pedido correctamente. Este es su número de referencia:')}
    <p style="margin:0 0 24px;padding:14px 16px;background-color:#F1F5F9;border-radius:8px;color:#1E293B;font-size:20px;font-weight:800;letter-spacing:0.5px;text-align:center;">${escaparHtml(pedido.numeroPedido)}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <th style="${encabezado}">Producto</th>
        <th style="${encabezado}text-align:center;">Cant.</th>
        <th style="${encabezado}text-align:right;">Precio unit.</th>
        <th style="${encabezado}text-align:right;">Subtotal</th>
      </tr>
      ${filas}
      <tr>
        <td colspan="3" style="padding:12px 6px;font-size:14px;font-weight:700;color:#1E293B;text-align:right;">Subtotal</td>
        <td style="padding:12px 6px;font-size:14px;font-weight:700;color:#1E293B;text-align:right;white-space:nowrap;">${formatCOP(pedido.subtotal)}</td>
      </tr>
    </table>
    <p style="margin:8px 0 0;color:#64748B;font-size:13px;line-height:1.6;">${escaparHtml(NOTA_ENVIO)}</p>
    ${subtitulo('Próximos pasos')}
    ${parrafo('Un asesor de TAELCO se comunicará contigo para coordinar el pago y el flete. Una vez confirmado el pago, preparamos el despacho.')}
    <p style="margin:24px 0 0;">${botonHtml('Ver mi pedido', urlPedido)}</p>`

  const textoLineas = pedido.lineas
    .map(
      (linea) =>
        `- ${linea.nombre}${linea.modelo ? ` (Modelo: ${linea.modelo})` : ''}\n  ${linea.cantidad} x ${formatCOP(linea.precioUnitario)} = ${formatCOP(linea.precioUnitario * linea.cantidad)}`
    )
    .join('\n')

  const texto = [
    `Hola ${pedido.nombreCliente},`,
    `Recibimos tu pedido correctamente. Número de pedido: ${pedido.numeroPedido}`,
    `Productos:\n${textoLineas}`,
    `Subtotal: ${formatCOP(pedido.subtotal)}\n${NOTA_ENVIO}`,
    'Próximos pasos: un asesor de TAELCO se comunicará contigo para coordinar el pago y el flete. Una vez confirmado el pago, preparamos el despacho.',
    `Ver mi pedido: ${urlPedido}`,
  ].join('\n\n')

  return correoCliente(`Recibimos tu pedido ${pedido.numeroPedido} — TAELCO`, 'Recibimos tu pedido', html, texto)
}

export type CotizacionCorreo = {
  nombreContacto: string
  lineas: { nombre: string; cantidad: number }[]
}

export function correoAcuseCotizacion(cotizacion: CotizacionCorreo): CorreoCliente {
  const items = cotizacion.lineas
    .map(
      (linea) =>
        `<li style="margin:0 0 6px;color:#334155;font-size:14px;">${linea.cantidad} × ${escaparHtml(linea.nombre)}</li>`
    )
    .join('')

  const html = `
    ${parrafo(`Hola ${escaparHtml(cotizacion.nombreContacto)},`)}
    ${parrafo('Recibimos tu solicitud de cotización. Nuestro equipo comercial la revisará y te enviará una propuesta.')}
    ${subtitulo('Productos solicitados')}
    <ul style="margin:0 0 16px;padding-left:20px;">${items}</ul>
    ${parrafo(COMPROMISO_RESPUESTA)}`

  const texto = [
    `Hola ${cotizacion.nombreContacto},`,
    'Recibimos tu solicitud de cotización. Nuestro equipo comercial la revisará y te enviará una propuesta.',
    `Productos solicitados:\n${cotizacion.lineas.map((linea) => `- ${linea.cantidad} x ${linea.nombre}`).join('\n')}`,
    COMPROMISO_RESPUESTA,
  ].join('\n\n')

  return correoCliente('Recibimos tu solicitud de cotización — TAELCO', 'Recibimos tu solicitud de cotización', html, texto)
}

export function correoAcuseContacto(mensaje: { nombre: string; asunto: string }): CorreoCliente {
  const asunto = mensaje.asunto || 'Sin asunto'

  const html = `
    ${parrafo(`Hola ${escaparHtml(mensaje.nombre)},`)}
    ${parrafo(`Recibimos tu mensaje con el asunto <strong>${escaparHtml(asunto)}</strong>.`)}
    ${parrafo(COMPROMISO_RESPUESTA)}`

  const texto = [
    `Hola ${mensaje.nombre},`,
    `Recibimos tu mensaje con el asunto "${asunto}".`,
    COMPROMISO_RESPUESTA,
  ].join('\n\n')

  return correoCliente('Recibimos tu mensaje — TAELCO', 'Recibimos tu mensaje', html, texto)
}

// Igual que enviarNotificacion: nunca lanza. El correo se arma dentro del try para que
// ni siquiera un error de plantilla afecte al pedido. Las respuestas del cliente van a
// EMAIL_REPLY_TO (ventas) y no al remitente automático.
export async function enviarConfirmacionCliente(
  destinatarioCliente: string,
  construirCorreo: () => CorreoCliente
): Promise<void> {
  try {
    const correo = construirCorreo()
    const resend = getResend()
    if (!resend) {
      console.error('[Email]', 'enviarConfirmacionCliente', 'Falta RESEND_API_KEY: no se envió el correo')
      return
    }

    const replyTo = process.env.EMAIL_REPLY_TO?.trim()
    if (!replyTo) console.error('[Email]', 'enviarConfirmacionCliente', 'Falta EMAIL_REPLY_TO: se envía sin Reply-To')

    const { error } = await resend.emails.send({
      from: REMITENTE,
      to: destinatarioCliente,
      replyTo: replyTo || undefined,
      subject: correo.asunto,
      html: correo.html,
      text: correo.texto,
    })

    if (error) console.error('[Email]', 'resend.emails.send (cliente)', error)
  } catch (error) {
    console.error('[Email]', 'enviarConfirmacionCliente', error)
  }
}
