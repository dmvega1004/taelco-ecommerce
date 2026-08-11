export type CategoriaDef = {
  slug: string;
  nombre: string;
  titulo: string;
  descripcion: string;
  imagen: string;
  subcategorias: string[];
  dbCategories: string[];
  filtroKit?: boolean;
};

// NOTA: las imágenes reutilizan temporalmente las fotos existentes en /public/hero/.
// Reemplazar por fotografías definitivas de cada línea de producto.
export const CATEGORIAS: CategoriaDef[] = [
  {
    slug: "soluciones-integrales",
    nombre: "Soluciones Integrales",
    titulo: "Kits TAELCO — Soluciones Prearmadas",
    descripcion:
      "Conjuntos completos listos para instalar. Todo lo que necesitas en una sola referencia, sin riesgo de incompatibilidad entre componentes.",
    imagen: "/hero/porton_moderno.jpg",
    subcategorias: [
      "Kits de Motorización Residencial",
      "Kits de Acceso Peatonal",
      "Kits de Control Vehicular",
    ],
    dbCategories: [],
    filtroKit: true,
  },
  {
    slug: "acceso-vehicular",
    nombre: "Motores y Automatización",
    titulo: "Acceso Vehicular",
    descripcion:
      "Automatización robusta y eficiente para el control de tráfico y resguardo perimetral.",
    imagen: "/hero/porton_moderno.jpg",
    subcategorias: [
      "Barreras Vehiculares (Talanqueras)",
      "Motores para Portones Corredizos",
      "Motores para Portones Batientes",
      "Motores para Portones Seccionados",
    ],
    dbCategories: ["Motores", "Barreras Vehiculares"],
  },
  {
    slug: "acceso-peatonal",
    nombre: "Acceso Peatonal",
    titulo: "Acceso Peatonal",
    descripcion:
      "Control de flujo y seguridad para el ingreso de personas en instalaciones corporativas, comerciales e industriales.",
    imagen: "/hero/servicio_tecnico_porton_electrico.jpg",
    subcategorias: [
      "Torniquetes de Trípode",
      "Torniquetes de Cuerpo Entero",
      "Pasillos Motorizados / Flap Barriers",
      "Puertas Peatonales Automáticas",
    ],
    dbCategories: ["Torniquetes", "Puertas Automáticas"],
  },
  {
    slug: "control-acceso",
    nombre: "Control de Acceso",
    titulo: "Control de Acceso",
    descripcion:
      "Sistemas de validación de identidad de alta precisión y hardware de gestión centralizada.",
    imagen: "/hero/control_de_acceso.jpg",
    subcategorias: [
      "Paneles de Control (InBio, C3)",
      "Biometría Facial y Multibiométrica",
      "Lectores de Huella Digital",
      "Lectores RFID y UHF",
      "Accesorios (Electroimanes, Botones de salida)",
    ],
    dbCategories: ["Biometría", "Control de Acceso", "Accesorios"],
  },
];

export function getCategoriaBySlug(slug: string): CategoriaDef | undefined {
  return CATEGORIAS.find((categoria) => categoria.slug === slug);
}
