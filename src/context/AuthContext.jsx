import { createContext, useContext, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "../services/supabase";
import { setSentryUser } from "../lib/sentry";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const next = session?.user ?? null;
      setUser(next);
      setSentryUser(next);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session?.user ?? null;
      setUser(next);
      setSentryUser(next);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {loading ? (
        <div className="min-h-dvh flex items-center justify-center bg-volu-paper text-volu-muted">
          <Loader2 className="w-8 h-8 animate-spin text-volu-emerald" />
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  return useContext(AuthContext);
};
