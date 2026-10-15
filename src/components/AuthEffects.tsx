import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { initialAuthUrl } from "@/lib/auth-url";

/**
 * Routes visitors arriving from email links to the right place, wherever the link lands:
 * reset links open the new-password screen, expired links explain what happened, and a
 * confirmed sign-up gets a welcome.
 */
const AuthEffects = () => {
  const { user, loading, recovering } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const handled = useRef({ error: false, welcome: false });

  useEffect(() => {
    if (recovering && pathname !== "/auth/reset") navigate("/auth/reset", { replace: true });
  }, [recovering, pathname, navigate]);

  useEffect(() => {
    if (handled.current.error || !initialAuthUrl.error) return;
    handled.current.error = true;
    window.history.replaceState(null, "", window.location.pathname);
    navigate("/auth?mode=signin", { replace: true, state: { linkError: initialAuthUrl.error } });
  }, [navigate]);

  useEffect(() => {
    if (loading || !user || handled.current.welcome) return;
    if (initialAuthUrl.type === "signup" || initialAuthUrl.type === "email_change") {
      handled.current.welcome = true;
      toast({
        title: initialAuthUrl.type === "signup" ? "Email confirmed" : "Email updated",
        description: initialAuthUrl.type === "signup" ? "Welcome to Listoria — you're signed in." : "Your new email address is confirmed.",
      });
    }
  }, [loading, user, toast]);

  return null;
};

export default AuthEffects;
