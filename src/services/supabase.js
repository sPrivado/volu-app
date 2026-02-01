import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // ESTAS 3 LÍNEAS SOLUCIONAN EL DESLOGUEO AUTOMÁTICO
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    // Esto guarda la sesión en localStorage por defecto
    storage: window.localStorage,
  },
});
