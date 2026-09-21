'use server'

import { generarMarcaTiempo } from '@/lib/antispam'

// Único propósito: entregarle al cliente una marca de tiempo firmada por el servidor
// cuando un formulario se monta. El cliente no puede fabricarla (requiere la service
// role key), así que sirve para medir el tiempo real entre "se mostró" y "se envió".
export async function obtenerMarcaTiempo() {
  return generarMarcaTiempo()
}
