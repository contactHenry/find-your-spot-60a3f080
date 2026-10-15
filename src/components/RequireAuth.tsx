import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

/** Shows a quiet loader while the session loads, then sends signed-out visitors to sign in. */
const RequireAuth = ({ children, admin = false }: { children: ReactNode; admin?: boolean }) => {
  const { user, loading, isAdmin, profileLoading } = useAuth();
  const location = useLocation();

  if (loading || (admin && user && profileLoading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search + location.hash);
    return <Navigate to={`/auth?mode=signin&redirect=${redirect}`} replace />;
  }
  if (admin && !isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

export default RequireAuth;
