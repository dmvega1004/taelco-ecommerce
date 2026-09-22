export type MarcaDef = {
  slug: string;
  nombre: string;
  // Valor exacto de products.brand. Los cuatro primeros existen hoy en la base
  // (ZKTeco, BFT, ACCESSMATIC, PPA); LiftMaster aún no tiene referencias cargadas,
  // por eso su página muestra el estado "Próximamente" hasta que se agreguen.
  dbValue: string;
  // NOTA: agrega los archivos reales en /public/marcas/ (PNG con fondo transparente,
  // ~200px de ancho). Mientras no exista el archivo, MarcaLogo muestra el nombre
  // de la marca como texto en su lugar.
  logo: string;
  pais: string;
  descripcion: string;
  especialidad: string;
};

export const MARCAS: MarcaDef[] = [
  {
    slug: "zkteco",
    nombre: "ZKTeco",
    dbValue: "ZKTeco",
    logo: "/marcas/zkteco.png",
    pais: "China",
    descripcion:
      "ZKTeco fabrica equipos de biometría y control de acceso a gran escala, con un catálogo amplio que va desde lectores de huella individuales hasta paneles para instalaciones grandes. Es la marca que TAELCO usa con más frecuencia en proyectos de control de acceso por la disponibilidad constante de referencias y repuestos.",
    especialidad: "Control de acceso, biometría y torniquetes",
  },
  {
    slug: "bft",
    nombre: "BFT",
    dbValue: "BFT",
    logo: "/marcas/bft.png",
    pais: "Italia",
    descripcion:
      "BFT es un fabricante italiano de motores y automatismos para portones, con varias décadas en el mercado y presencia en distribuidores de toda la región. Sus motores corredizos y batientes están entre los más solicitados por instaladores que buscan un equipo duradero y con repuestos fáciles de conseguir.",
    especialidad: "Motores para portones corredizos y batientes",
  },
  {
    slug: "accessmatic",
    nombre: "ACCESSMATIC",
    dbValue: "ACCESSMATIC",
    logo: "/marcas/accessmatic.png",
    pais: "Colombia",
    descripcion:
      "ACCESSMATIC es un fabricante colombiano de motores y automatismos para puertas peatonales y garajes, pensado para las condiciones y el servicio técnico del mercado latinoamericano. Al ser una marca regional, conseguir repuestos y soporte suele tomar menos tiempo que con fabricantes de otros continentes.",
    especialidad: "Puertas automáticas y motores de garaje",
  },
  {
    slug: "ppa",
    nombre: "PPA",
    dbValue: "PPA",
    logo: "/marcas/ppa.png",
    pais: "Brasil",
    descripcion:
      "PPA es un fabricante brasileño de automatizadores con fuerte presencia en Suramérica y una red de distribución que facilita conseguir repuestos originales. Es una alternativa frecuente cuando se necesita un automatizador robusto para barreras vehiculares con soporte regional.",
    especialidad: "Barreras vehiculares y automatizadores",
  },
  {
    slug: "liftmaster",
    nombre: "LiftMaster",
    dbValue: "LiftMaster",
    logo: "/marcas/liftmaster.png",
    pais: "Estados Unidos",
    descripcion:
      "LiftMaster fabrica operadores de puertas de garaje y acceso comercial en Estados Unidos, con estándares de fabricación orientados al mercado norteamericano. TAELCO la ofrece para proyectos residenciales y comerciales que buscan específicamente esta marca.",
    especialidad: "Operadores residenciales y comerciales",
  },
];

export function getMarcaBySlug(slug: string): MarcaDef | undefined {
  return MARCAS.find((marca) => marca.slug === slug);
}
