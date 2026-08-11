import { createClient } from '@supabase/supabase-js'

// Lee las variables de entorno que acabas de guardar
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Crea y exporta la conexión para usarla en toda la tienda
export const supabase = createClient(supabaseUrl, supabaseAnonKey)