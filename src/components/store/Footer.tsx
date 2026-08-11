import Image from "next/image";
import Link from "next/link";
import { Phone, MessageCircle, Mail, MapPin } from "lucide-react";
import { CATEGORIAS } from "@/lib/categorias";

const WHATSAPP_NUMERO = "573132945368";
// TODO: reemplazar por el correo definitivo de contacto comercial
const EMAIL_CONTACTO = "contacto@taelco.com.co";

const ENLACES_EMPRESA = [
  { label: "Servicio Técnico", href: "/servicios" },
  { label: "Contacto", href: "#" }, // TODO: crear página /contacto
  { label: "Garantías", href: "#" }, // TODO: crear página /garantias
  { label: "Envíos y Devoluciones", href: "#" }, // TODO: crear página /envios-devoluciones
];

const MARCAS = ["ZKTeco", "BFT", "LiftMaster", "Accessmatic"];

export default function Footer() {
  return (
    <footer className="bg-taelco-carbon text-slate-300">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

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

          {/* Columna 3: Empresa */}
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

          {/* Columna 4: Contacto */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Contacto
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              <li>
                <a
                  href="tel:+573132945368"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone size={16} className="text-taelco-cian flex-shrink-0" />
                  +57 313 294 5368
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent("Hola, quiero más información sobre sus productos.")}`}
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
                  href={`mailto:${EMAIL_CONTACTO}`}
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail size={16} className="text-taelco-cian flex-shrink-0" />
                  {EMAIL_CONTACTO}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-taelco-cian flex-shrink-0" />
                Bucaramanga, Santander — Colombia
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Barra inferior */}
      <div className="border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 TAELCO. Todos los derechos reservados.</p>
          <p>{MARCAS.join(" · ")}</p>
        </div>
      </div>
    </footer>
  );
}
