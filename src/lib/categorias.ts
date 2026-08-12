export type SubcategoriaDef = {
  slug: string;
  nombre: string;
  dbValue: string;
};

export type CategoriaDef = {
  slug: string;
  nombre: string;
  titulo: string;
  descripcion: string;
  imagen: string;
  subcategorias: SubcategoriaDef[];
  dbCategories: string[];
  filtroKit?: boolean;
};

// NOTA: las imágenes reutilizan temporalmente las fotos existentes en /public/hero/.
// Reemplazar por fotografías definitivas de cada línea de producto.
export const CATEGORIAS: CategoriaDef[] = [
  {
    slug: "soluciones-integrales",
    nombre: "Kits",
    titulo: "Kits TAELCO — Soluciones Prearmadas",
    descripcion:
      "Conjuntos completos listos para instalar. Todo lo que necesitas en una sola referencia, sin riesgo de incompatibilidad entre componentes.",
    imagen: "/hero/porton_moderno.jpg",
    subcategorias: [
      {
        slug: "kits-de-motorizacion-residencial",
        nombre: "Kits de Motorización Residencial",
        dbValue: "Kits de Motorización Residencial",
      },
      {
        slug: "kits-de-acceso-peatonal",
        nombre: "Kits de Acceso Peatonal",
        dbValue: "Kits de Acceso Peatonal",
      },
      {
        slug: "kits-de-control-vehicular",
        nombre: "Kits de Control Vehicular",
        dbValue: "Kits de Control Vehicular",
      },
    ],
    dbCategories: [],
    filtroKit: true,
  },
  {
    slug: "acceso-vehicular",
    nombre: "Motores",
    titulo: "Acceso Vehicular",
    descripcion:
      "Automatización robusta y eficiente para el control de tráfico y resguardo perimetral.",
    imagen: "/hero/porton_moderno.jpg",
    subcategorias: [
      {
        slug: "barreras-vehiculares-talanqueras",
        nombre: "Barreras Vehiculares (Talanqueras)",
        dbValue: "Barreras Vehiculares (Talanqueras)",
      },
      {
        slug: "motores-para-portones-corredizos",
        nombre: "Motores para Portones Corredizos",
        dbValue: "Motores para Portones Corredizos",
      },
      {
        slug: "motores-para-portones-batientes",
        nombre: "Motores para Portones Batientes",
        dbValue: "Motores para Portones Batientes",
      },
      {
        slug: "motores-para-portones-seccionados",
        nombre: "Motores para Portones Seccionados",
        dbValue: "Motores para Portones Seccionados",
      },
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
      {
        slug: "torniquetes-de-tripode",
        nombre: "Torniquetes de Trípode",
        dbValue: "Torniquetes de Trípode",
      },
      {
        slug: "torniquetes-de-cuerpo-entero",
        nombre: "Torniquetes de Cuerpo Entero",
        dbValue: "Torniquetes de Cuerpo Entero",
      },
      {
        slug: "pasillos-motorizados-flap-barriers",
        nombre: "Pasillos Motorizados / Flap Barriers",
        dbValue: "Pasillos Motorizados / Flap Barriers",
      },
      {
        slug: "puertas-peatonales-automaticas",
        nombre: "Puertas Peatonales Automáticas",
        dbValue: "Puertas Peatonales Automáticas",
      },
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
      { slug: "paneles-de-acceso", nombre: "Paneles de Acceso", dbValue: "Paneles de Acceso" },
      { slug: "multibiometrico", nombre: "Multibiométrico", dbValue: "Multibiométrico" },
      { slug: "reconocimiento-facial", nombre: "Reconocimiento Facial", dbValue: "Reconocimiento Facial" },
      { slug: "huella", nombre: "Lectores de Huella", dbValue: "Huella" },
      { slug: "biometrico", nombre: "Terminales Biométricos", dbValue: "Biométrico" },
      { slug: "rfid", nombre: "Lectores RFID", dbValue: "RFID" },
    ],
    dbCategories: ["Biometría", "Control de Acceso", "Accesorios"],
  },
];

export function getCategoriaBySlug(slug: string): CategoriaDef | undefined {
  return CATEGORIAS.find((categoria) => categoria.slug === slug);
}

export function getSubcategoria(
  categoriaSlug: string,
  subSlug: string
): SubcategoriaDef | undefined {
  const categoria = getCategoriaBySlug(categoriaSlug);
  return categoria?.subcategorias.find((sub) => sub.slug === subSlug);
}
