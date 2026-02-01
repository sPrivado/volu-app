import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";

// 1. Creamos el contexto (la nube vacía)
const AuthContext = createContext();

// 2. Creamos el componente Proveedor (el que llena la nube de datos)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // A. Preguntar a Supabase si ya hay una sesión activa al cargar
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // B. Escuchar cambios en vivo (si se loguea o desloguea)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // C. Exponemos los datos a toda la app
  return (
    <AuthContext.Provider value={{ user, loading }}>
      {/* Si está cargando, no mostramos nada para evitar parpadeos */}
      {!loading && children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  return useContext(AuthContext);
};
