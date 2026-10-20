import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { isAdminAccessGranted } from "@/lib/adminAccess";

interface UseAdminAuthReturn {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
}

export function useAdminAuth(): UseAdminAuthReturn {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let verification = 0;
    const checkAuth = async () => {
      const current = ++verification;
      setUser(null);
      setLoading(true);
      try {
        const { data: { user: authenticatedUser }, error: authError } = await supabase.auth.getUser();
        
        if (!authenticatedUser || authError) {
          if (active && current === verification) navigate("/admin/login", { replace: true });
          return;
        }

        // Check admin role using the secure has_role function
        const { data: hasRole, error: roleError } = await supabase.rpc("has_role", {
          _user_id: authenticatedUser.id,
          _role: "admin",
        });

        if (!active || current !== verification) return;
        if (!isAdminAccessGranted(authenticatedUser.id, hasRole, roleError)) {
          navigate("/admin/login", { replace: true });
          return;
        }

        setUser(authenticatedUser);
      } catch (error) {
        if (active && current === verification) navigate("/admin/login", { replace: true });
      } finally {
        if (active && current === verification) setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          verification++;
          setUser(null);
          setLoading(false);
          navigate("/admin/login", { replace: true });
        } else {
          // Do not call auth methods inside the auth event callback.
          verification++;
          setUser(null);
          setLoading(true);
          setTimeout(() => { if (active) void checkAuth(); }, 0);
        }
      }
    );

    return () => {
      active = false;
      verification++;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const logout = async () => {
    setUser(null);
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  return { user, loading, logout };
}
