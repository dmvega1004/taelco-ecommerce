// Nombre del campo trampa (honeypot), compartido entre el formulario (cliente) y la
// validación (servidor, en src/lib/antispam.ts). Vive en un archivo aparte porque
// antispam.ts es `server-only` y no puede importarse desde un Client Component.
// No usar un nombre que un gestor de contraseñas reconozca por heurística (nombre o
// etiqueta): rellenan campos así aunque tengan autoComplete="off". "empresa_web" caía
// justo en eso, sobre todo en el checkout, que además pide empresa y NIT reales.
export const CAMPO_TRAMPA = 'ref_interna_2'
