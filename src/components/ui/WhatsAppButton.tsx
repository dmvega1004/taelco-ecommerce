"use client";

import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMERO = "573132945368";
const MENSAJE = "Hola, tengo dudas técnicas sobre sus productos.";

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(MENSAJE)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp a soporte técnico de TAELCO"
      className="group fixed bottom-6 right-6 z-40 flex items-center"
    >
      {/* Etiqueta lateral (visible en hover, solo desktop) */}
      <span
        className="
          hidden sm:block
          mr-3 whitespace-nowrap
          bg-taelco-carbon text-white text-sm font-medium
          px-4 py-2 rounded-lg shadow-lg
          opacity-0 translate-x-2 pointer-events-none
          group-hover:opacity-100 group-hover:translate-x-0
          transition-all duration-300
        "
      >
        ¿Dudas técnicas? Escríbenos
      </span>

      {/* Botón circular con anillo de pulso */}
      <span className="relative flex items-center justify-center w-14 h-14">
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-75 animate-ping" />
        <span
          className="
            relative flex items-center justify-center
            w-14 h-14 rounded-full bg-[#25D366]
            shadow-xl transition-transform duration-300
            group-hover:scale-110
          "
        >
          <MessageCircle size={28} className="text-white" />
        </span>
      </span>
    </a>
  );
}
