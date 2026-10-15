import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { initialAuthUrl } from "@/lib/auth-url";
import type { User, Session } from "@supabase/supabase-js";

interface AuthCtx {
  user: User | null;
  session: Session | null;
  /** True until the stored session has been read; avoids flashing signed-out UI. */
  loading: boolean;
  isAdmin: boolean;
  /** True while the signed-in user's profile and roles are still loading. */
  profileLoading: boolean;
  /** Name from the profile, falling back to sign-up metadata, then the email prefix. */
  displayName: string;
  /** Set when the visitor arrived from a password-reset link. */
  recovering: boolean;
  clearRecovery: () => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  session: null,
  loading: true,
  isAdmin: false,
  profileLoading: false,
  displayName: "",
  recovering: false,
  clearRecovery: () => {},
  refreshProfile: async () => {},
  signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profileName, setProfileName] = useState<string | null>(null);
  // Which user id the loaded profile/roles belong to; anything else means "still loading".
  const [profileFor, setProfileFor] = useState<string | null>(null);
  const [recovering, setRecovering] = useState(initialAuthUrl.type === "recovery");
  const user = session?.user ?? null;

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
      setSession(next);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session: current } }) => {
      setSession(current);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const [{ data: profile }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("name").eq("user_id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);
    setProfileName(profile?.name ?? null);
    setIsAdmin(Boolean(roles?.some((r) => r.role === "admin")));
    setProfileFor(user.id);
  }, [user]);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      setProfileName(null);
      setProfileFor(null);
      return;
    }
    // Defer so we never call Supabase from inside the auth callback.
    const id = setTimeout(() => void refreshProfile(), 0);
    return () => clearTimeout(id);
  }, [user, refreshProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setRecovering(false);
  }, []);

  const displayName =
    profileName ?? (user?.user_metadata?.name as string | undefined) ?? user?.email?.split("@")[0] ?? "";

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAdmin,
        profileLoading: Boolean(user) && profileFor !== user?.id,
        displayName,
        recovering,
        clearRecovery: () => setRecovering(false),
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
