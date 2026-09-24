export type SubcategoriaDef = {
  slug: string;
  nombre: string;
  // Valor exacto de products.subcategory
  dbValue: string;
  // Valor exacto de products.category para los productos de esta subcategoría
  dbCategory: string;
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
    subcategorias: [],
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
        dbCategory: "Barreras Vehiculares",
      },
      {
        slug: "motores-para-portones-corredizos",
        nombre: "Motores para Portones Corredizos",
        dbValue: "Motores para Portones Corredizos",
        dbCategory: "Motores",
      },
      {
        slug: "motores-para-portones-batientes",
        nombre: "Motores para Portones Batientes",
        dbValue: "Motores para Portones Batientes",
        dbCategory: "Motores",
      },
      {
        slug: "motores-para-portones-seccionados",
        nombre: "Motores para Portones Seccionados",
        dbValue: "Motores para Portones Seccionados",
        dbCategory: "Motores",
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
        dbCategory: "Torniquetes",
      },
      {
        slug: "torniquetes-de-cuerpo-entero",
        nombre: "Torniquetes de Cuerpo Entero",
        dbValue: "Torniquetes de Cuerpo Entero",
        dbCategory: "Torniquetes",
      },
      {
        slug: "puertas-peatonales-automaticas",
        nombre: "Puertas Peatonales Automáticas",
        dbValue: "Puertas Peatonales Automáticas",
        dbCategory: "Puertas Automáticas",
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
      { slug: "paneles-de-acceso", nombre: "Paneles de Acceso", dbValue: "Paneles de Acceso", dbCategory: "Control de Acceso" },
      { slug: "multibiometrico", nombre: "Multibiométrico", dbValue: "Multibiométrico", dbCategory: "Control de Acceso" },
      { slug: "reconocimiento-facial", nombre: "Reconocimiento Facial", dbValue: "Reconocimiento Facial", dbCategory: "Control de Acceso" },
      { slug: "huella", nombre: "Lectores de Huella", dbValue: "Huella", dbCategory: "Control de Acceso" },
      { slug: "biometrico", nombre: "Terminales Biométricos", dbValue: "Biométrico", dbCategory: "Control de Acceso" },
      { slug: "rfid", nombre: "Lectores RFID", dbValue: "RFID", dbCategory: "Control de Acceso" },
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

// Ubica un producto en el árbol de categorías: primero por subcategoría (más
// específica), luego por categoría de base de datos y, si es kit, en Kits.
export function getUbicacionProducto(product: {
  category: string;
  subcategory?: string;
  is_kit: boolean;
}): { categoria: CategoriaDef; subcategoria?: SubcategoriaDef } | undefined {
  if (product.subcategory) {
    for (const categoria of CATEGORIAS) {
      const subcategoria = categoria.subcategorias.find((sub) => sub.dbValue === product.subcategory);
      if (subcategoria) return { categoria, subcategoria };
    }
  }

  const categoria =
    CATEGORIAS.find((cat) => cat.dbCategories.includes(product.category)) ??
    (product.is_kit ? CATEGORIAS.find((cat) => cat.filtroKit) : undefined);

  return categoria ? { categoria } : undefined;
}

// Subcategoría (y su categoría del menú) a partir del valor guardado en products.subcategory
export function getSubcategoriaPorDbValue(
  dbValue: string | null | undefined
): { categoria: CategoriaDef; subcategoria: SubcategoriaDef } | undefined {
  if (!dbValue) return undefined;
  for (const categoria of CATEGORIAS) {
    const subcategoria = categoria.subcategorias.find((sub) => sub.dbValue === dbValue);
    if (subcategoria) return { categoria, subcategoria };
  }
  return undefined;
}
