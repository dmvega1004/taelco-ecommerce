import type { Metadata } from 'next'
import Link from 'next/link'
import { CONTACTO, whatsappUrl } from '@/lib/contacto'
import { SITE_URL } from '@/lib/site'
import LegalPage from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Política de Privacidad | TAELCO',
  description:
    'Cómo TAELCO recolecta, usa y protege tus datos personales, conforme a la Ley 1581 de 2012 y el Decreto 1074 de 2015 de Colombia.',
  alternates: { canonical: `${SITE_URL}/privacidad` },
}

export default function PrivacidadPage() {
  return (
    <LegalPage titulo="Política de Privacidad y Tratamiento de Datos" actualizado="Septiembre de 2026">
      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Responsable del tratamiento</h2>
        <p className="leading-relaxed text-slate-600">
          TAELCO, con domicilio en {CONTACTO.ciudad}, {CONTACTO.pais}, es responsable del tratamiento de los datos
          personales que recoge a través de este sitio web. Puedes contactarnos por correo a{' '}
          <a href={`mailto:${CONTACTO.correo}`} className="font-semibold text-taelco-azul hover:underline">
            {CONTACTO.correo}
          </a>{' '}
          o por{' '}
          <a
            href={whatsappUrl('Hola, tengo una consulta sobre el tratamiento de mis datos.')}
            data-origen="privacidad"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-taelco-azul hover:underline"
          >
            WhatsApp
          </a>{' '}
          al {CONTACTO.telefono}. Esta política se rige por la Ley 1581 de 2012 y el Decreto 1074 de 2015, que
          regulan la protección de datos personales en Colombia.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Qué datos recogemos y en qué formularios</h2>
        <ul className="flex flex-col gap-3 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Pedido (checkout):</strong> nombre o razón social, tipo y número de
            documento, correo, teléfono, dirección, ciudad y departamento de envío.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Cotización empresarial:</strong> nombre de contacto, empresa o
            conjunto residencial (opcional), NIT o cédula (opcional), correo, teléfono, ciudad y departamento
            (opcionales) y el detalle de los productos que solicitas cotizar.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Formulario de contacto:</strong> nombre, correo, teléfono (opcional),
            asunto y el mensaje que escribes.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Suscripción al boletín:</strong> nombre, correo y ciudad (opcional).
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Para qué usamos tus datos</h2>
        <ul className="flex flex-col gap-3 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">Gestionar y dar seguimiento a tu pedido: contactarte para coordinar el pago, el flete y la entrega.</li>
          <li className="list-disc leading-relaxed">Elaborar y enviarte una propuesta comercial cuando solicitas una cotización.</li>
          <li className="list-disc leading-relaxed">Responder las consultas que envías por el formulario de contacto.</li>
          <li className="list-disc leading-relaxed">Enviarte fichas técnicas, novedades y promociones si te suscribes al boletín.</li>
          <li className="list-disc leading-relaxed">
            Prevenir el uso abusivo de nuestros formularios (ver la sección siguiente sobre el hash de IP).
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Sobre el hash de tu dirección IP</h2>
        <p className="leading-relaxed text-slate-600">
          Cuando envías cualquiera de nuestros formularios, convertimos tu dirección IP en un hash (una huella
          irreversible que no se puede convertir de vuelta en la IP original) usando una clave secreta del servidor.
          Ese hash se usa únicamente para contar cuántas solicitudes vienen del mismo origen en una hora y así evitar
          que un mismo equipo sature un formulario. Nunca guardamos tu IP en texto plano, no la usamos para ubicarte
          ni para ningún otro fin, y el registro se elimina automáticamente a las 24 horas de creado.
        </p>
      </section>

      <section id="cookies" className="scroll-mt-24">
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Cookies, analítica y publicidad</h2>
        <p className="mb-3 leading-relaxed text-slate-600">
          Las cookies son pequeños archivos que un sitio web guarda en tu navegador para recordar información entre
          una visita y otra. Además de lo estrictamente necesario para que el sitio funcione (como guardar en tu
          navegador los productos de tu carrito y tu elección sobre cookies), usamos cookies de analítica de Google
          Analytics y de publicidad de Google Ads.
        </p>
        <ul className="mb-3 flex flex-col gap-3 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Solo con tu autorización:</strong> Google Analytics y Google Ads no
            se cargan hasta que pulsas &quot;Aceptar&quot; en el aviso de cookies. Si lo rechazas o no respondes, no
            se instala ninguna cookie de analítica ni de publicidad.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Analítica:</strong> saber qué páginas y productos se consultan, desde
            dónde nos contactan y cómo avanzan los pedidos, para mejorar el contenido y el funcionamiento del sitio.
            Las estadísticas son agregadas: no enviamos a Google tu nombre, correo ni teléfono.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Publicidad:</strong> usamos Google Ads para medir qué anuncios generan
            contactos, es decir, si llegaste al sitio desde uno de nuestros anuncios y luego nos escribiste o
            llamaste. No vendemos tus datos ni los compartimos con terceros para otros fines.
          </li>
          <li className="list-disc leading-relaxed">
            <strong className="text-slate-800">Cómo cambiar tu elección o revocar la autorización:</strong> usa el
            enlace &quot;Configurar cookies&quot; al pie de cualquier página para volver a ver el aviso y pulsa
            &quot;Rechazar&quot;; dejamos de medir y borramos las cookies de analítica y publicidad de este sitio.
            También puedes borrar los datos de este sitio en la configuración de tu navegador; en la siguiente visita
            te preguntaremos de nuevo.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Tiempo de conservación</h2>
        <p className="leading-relaxed text-slate-600">
          Conservamos tus datos mientras exista una relación comercial vigente (un pedido en trámite, una cotización
          en gestión) y, después, durante el tiempo necesario para cumplir obligaciones legales, contables y
          fiscales, o hasta que ejerzas tu derecho de supresión conforme se explica abajo.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Tus derechos</h2>
        <p className="mb-3 leading-relaxed text-slate-600">Como titular de tus datos personales, tienes derecho a:</p>
        <ul className="flex flex-col gap-2 pl-5 text-slate-600">
          <li className="list-disc leading-relaxed">Conocer, actualizar y rectificar los datos que tenemos sobre ti.</li>
          <li className="list-disc leading-relaxed">Solicitar prueba de la autorización que nos diste para tratarlos.</li>
          <li className="list-disc leading-relaxed">Ser informado sobre el uso que les hemos dado.</li>
          <li className="list-disc leading-relaxed">
            Solicitar la supresión de tus datos o revocar la autorización, cuando no exista un deber legal o
            contractual que nos obligue a conservarlos.
          </li>
          <li className="list-disc leading-relaxed">Acceder de forma gratuita a tus datos personales.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-taelco-carbon">Cómo ejercer tus derechos</h2>
        <p className="leading-relaxed text-slate-600">
          Escríbenos a{' '}
          <a href={`mailto:${CONTACTO.correo}`} className="font-semibold text-taelco-azul hover:underline">
            {CONTACTO.correo}
          </a>{' '}
          o por el <Link href="/contacto" className="font-semibold text-taelco-azul hover:underline">formulario de contacto</Link>, indicando tu solicitud (conocer, actualizar,
          rectificar, suprimir tus datos o revocar tu autorización) y los datos que te identifiquen. Te daremos
          respuesta dentro de los plazos que establece la ley.
        </p>
      </section>
    </LegalPage>
  )
}
