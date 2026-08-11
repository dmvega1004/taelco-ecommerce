"use client"

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

// Definimos el contenido exacto de cada diapositiva
const slides = [
  {
    id: 1,
    image: "/hero/porton_moderno.jpg", // Asegúrate de que la extensión coincida (.jpg, .webp o .png)
    title: "Automatización de Alta Gama.",
    description: "Kits completos listos para instalar. Potencia y confiabilidad para cualquier tipo de acceso.",
    buttonText: "Ver Kits Completos",
    buttonLink: "/categoria/soluciones-integrales",
    buttonStyle: "bg-blue-600 hover:bg-blue-700 text-white"
  },
  {
    id: 2,
    image: "/hero/control_de_acceso.jpg",
    title: "Seguridad y Control Absoluto.",
    description: "Tecnología de punta en biometría para proteger tu edificio, empresa o conjunto residencial.",
    buttonText: "Explorar Control de Acceso",
    buttonLink: "/categoria/control-acceso",
    buttonStyle: "bg-blue-600 hover:bg-blue-700 text-white"
  },
  {
    id: 3,
    image: "/hero/servicio_tecnico_porton_electrico.jpg",
    title: "Respaldo y Garantía Local.",
    description: "Expertos en instalación, configuración y mantenimiento en Bucaramanga y su Área Metropolitana.",
    buttonText: "Agendar Visita Técnica",
    buttonLink: "/servicios",
    buttonStyle: "bg-white hover:bg-slate-100 text-slate-900"
  }
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Efecto para cambiar la diapositiva automáticamente cada 6 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full h-[70vh] md:h-[80vh] overflow-hidden bg-slate-900">
      
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          {/* Capa 1: Imagen de Fondo */}
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${slide.image})` }}
          />
          
          {/* Capa 2: Filtro Oscuro (Overlay) */}
          <div className="absolute inset-0 bg-black/60" />

          {/* Capa 3: Contenido (Textos y Botones) */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 max-w-5xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight animate-fade-in-up">
              {slide.title}
            </h1>
            <p className="text-lg md:text-2xl text-slate-200 mb-10 max-w-2xl font-light">
              {slide.description}
            </p>
            <Link 
              href={slide.buttonLink}
              className={`flex items-center gap-2 px-8 py-4 rounded-md font-bold text-sm md:text-base transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 ${slide.buttonStyle}`}
            >
              {slide.buttonText}
              <ChevronRight size={20} />
            </Link>
          </div>
        </div>
      ))}

      {/* Indicadores de navegación (Puntitos inferiores) */}
      <div className="absolute bottom-8 left-0 right-0 z-20 flex justify-center gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-blue-500 w-8" : "bg-white/50 hover:bg-white"
            }`}
            aria-label={`Ir a la diapositiva ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}