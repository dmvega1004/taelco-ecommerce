import Image from "next/image";
import Link from "next/link";
import { Phone, MessageCircle, Mail, MapPin, Clock } from "lucide-react";
import { CATEGORIAS } from "@/lib/categorias";
import { MARCAS } from "@/lib/marcas";
import { CONTACTO, horarioLegible, whatsappUrl } from "@/lib/contacto";
import { SERVICIOS } from "@/lib/servicios";
import { FacebookIcon, InstagramIcon } from "@/components/icons/SocialIcons";
import CookieSettingsLink from "@/components/ui/CookieSettingsLink";

const ENLACES_EMPRESA = [
  { label: "Nosotros", href: "/nosotros" },
  { label: "Proyectos", href: "/proyectos" },
  { label: "Marcas", href: "/marcas" },
  { label: "Contacto", href: "/contacto" },
  { label: "Garantías", href: "/garantias" },
  { label: "Envíos y Devoluciones", href: "/envios-devoluciones" },
  { label: "Privacidad", href: "/privacidad" },
];

export default function Footer() {
  return (
    <footer className="bg-taelco-carbon text-slate-300">
      {/* Bloque de contacto destacado */}
      <div className="border-b border-slate-700">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-14 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-6">
            ¿Tienes una inquietud o necesitas asesoría técnica?
          </h2>
          <a
            href={whatsappUrl("Hola, tengo una inquietud y necesito asesoría técnica.")}
            data-origen="footer_cta"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-taelco-cian text-2xl md:text-3xl font-bold hover:text-white transition-colors mb-6"
          >
            <MessageCircle size={28} className="flex-shrink-0" />
            {CONTACTO.telefono}
          </a>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
            <a
              href={`mailto:${CONTACTO.correo}`}
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Mail size={16} className="text-taelco-cian flex-shrink-0" />
              {CONTACTO.correo}
            </a>
            <span className="hidden sm:inline text-slate-600">·</span>
            <span className="flex items-center gap-2">
              <Clock size={16} className="text-taelco-cian flex-shrink-0" />
              {horarioLegible().join(" · ")}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Columna 1: Marca */}
          <div>
            <Image
              src="/logo-taelco.png"
              alt="TAELCO Logo"
              width={140}
              height={44}
              className="w-auto h-auto object-contain brightness-0 invert mb-4"
            />
            <p className="text-sm text-slate-400 leading-relaxed">
              Ingeniería premium en automatización y control de acceso. Respaldo técnico local desde Bucaramanga.
            </p>
          </div>

          {/* Columna 2: Productos */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Productos
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              {CATEGORIAS.map((categoria) => (
                <li key={categoria.slug}>
                  <Link
                    href={`/categoria/${categoria.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {categoria.nombre}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/tienda" className="hover:text-white transition-colors">
                  Tienda
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Servicios */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Servicios
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              {SERVICIOS.map((servicio) => (
                <li key={servicio.slug}>
                  <Link href={`/servicios/${servicio.slug}`} className="hover:text-white transition-colors">
                    {servicio.nombreCorto}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/servicios" className="hover:text-white transition-colors">
                  Todos los servicios
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Empresa */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Empresa
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              {ENLACES_EMPRESA.map((enlace) => (
                <li key={enlace.label}>
                  <Link href={enlace.href} className="hover:text-white transition-colors">
                    {enlace.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 5: Contacto */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Contacto
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              <li>
                <a
                  href={`tel:+${CONTACTO.telefonoRaw}`}
                  data-origen="footer"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone size={16} className="text-taelco-cian flex-shrink-0" />
                  {CONTACTO.telefono}
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl("Hola, quiero más información sobre sus productos.")}
                  data-origen="footer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <MessageCircle size={16} className="text-taelco-cian flex-shrink-0" />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACTO.correo}`}
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail size={16} className="text-taelco-cian flex-shrink-0" />
                  {CONTACTO.correo}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-taelco-cian flex-shrink-0" />
                {CONTACTO.ciudad} — {CONTACTO.pais}
              </li>
              <li className="flex items-center gap-4 pt-1">
                <a
                  href={CONTACTO.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook de TAELCO"
                  className="hover:text-white transition-colors"
                >
                  <FacebookIcon size={18} />
                </a>
                <a
                  href={CONTACTO.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de TAELCO"
                  className="hover:text-white transition-colors"
                >
                  <InstagramIcon size={18} />
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Barra inferior */}
      <div className="border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © 2026 TAELCO. Todos los derechos reservados.
            <CookieSettingsLink className="ml-3 underline underline-offset-2 hover:text-white transition-colors" />
          </p>
          <p>{MARCAS.map((marca) => marca.nombre).join(" · ")}</p>
          <div className="flex items-center gap-4">
            <a
              href={CONTACTO.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de TAELCO"
              className="hover:text-white transition-colors"
            >
              <FacebookIcon size={16} />
            </a>
            <a
              href={CONTACTO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de TAELCO"
              className="hover:text-white transition-colors"
            >
              <InstagramIcon size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
