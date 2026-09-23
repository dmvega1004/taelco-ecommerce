// Clientes de TAELCO para la página Nosotros. Fuente: docs/CONTENIDO-NOSOTROS.md.
// El nombre solo se publica con autorización escrita del cliente: mientras no la haya,
// mostrarNombre queda en false y la página muestra únicamente sector y descripción.

export type Cliente = {
  sector: string
  descripcion: string
  nombre: string
  mostrarNombre: boolean
}

export const CLIENTES: Cliente[] = [
  {
    sector: 'Infraestructura eléctrica',
    // ESSA no es cliente directo: el contrato es con Redes y Obras, contratista de ESSA
    descripcion:
      'Contratista de ESSA. Mantenimiento electromecánico, de puertas automáticas, portones y motobombas en sedes y subestaciones, a nivel departamental.',
    nombre: 'Redes y Obras S.A.S.',
    mostrarNombre: true,
  },
  {
    sector: 'Zona franca y logística',
    descripcion: 'Contrato de mantenimiento de portones en bodegas.',
    nombre: 'ALS Administrador Logístico de Servicio Zona Franca S.A.S.',
    mostrarNombre: true,
  },
  {
    sector: 'Centros comerciales',
    descripcion: 'Mantenimiento eléctrico, electromecánico, de alarmas y locativo en locales.',
    nombre: 'Fire Energy S.A.S.',
    mostrarNombre: true,
  },
  {
    sector: 'Conjuntos residenciales',
    descripcion: 'Instalación de tres portones vehiculares y contrato de mantenimiento.',
    nombre: 'Conjunto Residencial Flora Club House',
    mostrarNombre: true,
  },
  {
    sector: 'Conjuntos residenciales',
    descripcion: 'Instalaciones y reparaciones.',
    nombre: 'Metrópolis III · Ruitoque Condominio',
    mostrarNombre: false,
  },
  {
    sector: 'Construcción',
    descripcion: 'Portón seccionado tipo americano en proyecto residencial en Ruitoque.',
    nombre: 'Country House Constructora S.A.S.',
    mostrarNombre: true,
  },
  {
    sector: 'Seguridad electrónica',
    descripcion: 'Mantenimiento preventivo y correctivo de dos portones y una puerta automática de vidrio.',
    nombre: 'GVS Colombia S.A.S.',
    mostrarNombre: true,
  },
  {
    sector: 'Estaciones de servicio',
    descripcion: 'Instalación de cámaras de seguridad.',
    nombre: 'Tecnología y Servicios para EDS',
    mostrarNombre: true,
  },
  {
    sector: 'Industria',
    descripcion: 'Mantenimiento preventivo de brazos electromecánicos.',
    nombre: 'M.R Ingenieros S.A.S.',
    mostrarNombre: false,
  },
]
