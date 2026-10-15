import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import { cn } from "@/lib/utils";
import SEO from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import authImage from "@/assets/hero-bg-2.jpg";

// Only follow same-origin, path-relative redirects.
const safeRedirect = (value: string | null) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : "/";

const Auth = () => {
  const [params, setParams] = useSearchParams();
  const isLogin = params.get("mode") !== "register";
  const setIsLogin = (login: boolean) => {
    const next = new URLSearchParams(params);
    next.set("mode", login ? "signin" : "register");
    setParams(next, { replace: true });
  };
  const redirectTo = safeRedirect(params.get("redirect"));
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate(redirectTo, { replace: true });
  }, [user, redirectTo, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast({ title: "Welcome back!" });
        navigate(redirectTo, { replace: true });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name },
            emailRedirectTo: `${window.location.origin}${redirectTo}`,
          },
        });
        if (error) throw error;
        toast({ title: "Check your email", description: "We sent you a confirmation link." });
      }
    } catch (err) {
      console.error("Auth error:", err);
      const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      let description = isLogin
        ? "Invalid email or password."
        : "Could not create your account. Please try again.";
      if (msg.includes("already registered") || msg.includes("already exists")) {
        description = "An account with this email already exists.";
      } else if (msg.includes("email") && msg.includes("confirm")) {
        description = "Please confirm your email before signing in.";
      }
      toast({ title: "Something went wrong", description, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title={isLogin ? "Sign in — Listoria" : "Create account — Listoria"}
        description={
          isLogin
            ? "Sign in to Listoria to save favorites, leave reviews, and list your business."
            : "Create a Listoria account to discover top-rated places, save favorites, and leave reviews."
        }
        canonical="/auth"
      />
      <Navbar />
      <main className="page-container flex flex-1 items-stretch py-10 md:py-16">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-border/70 bg-card lg:grid-cols-2">
          {/* Form */}
          <div className="flex items-center justify-center px-6 py-14 sm:px-12 md:py-20">
            <div className="w-full max-w-sm">
              <div role="tablist" aria-label="Account" className="mb-10 grid grid-cols-2 rounded-full bg-secondary p-1">
                {[
                  { label: "Sign in", login: true },
                  { label: "Create account", login: false },
                ].map((tab) => (
                  <button
                    key={tab.label}
                    role="tab"
                    type="button"
                    aria-selected={isLogin === tab.login}
                    onClick={() => setIsLogin(tab.login)}
                    className={cn(
                      "h-10 rounded-full text-sm font-semibold transition-all",
                      isLogin === tab.login ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <h1 className="font-display text-4xl font-semibold tracking-[-0.02em]">{isLogin ? "Welcome back" : "Join Listoria"}</h1>
              <p className="mt-3 text-muted-foreground">
                {isLogin ? "Sign in to see your favorites and reviews." : "Save places, share reviews and list your business."}
              </p>

              <form onSubmit={handleSubmit} className="mt-10 space-y-5">
                {!isLogin && (
                  <div>
                    <label htmlFor="name" className="field-label">Name</label>
                    <input id="name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" maxLength={120} />
                  </div>
                )}
                <div>
                  <label htmlFor="email" className="field-label">Email</label>
                  <input id="email" type="email" className="field" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
                </div>
                <div>
                  <label htmlFor="password" className="field-label">Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      className="field pr-12"
                      autoComplete={isLogin ? "current-password" : "new-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder={isLogin ? "Your password" : "At least 6 characters"}
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn-primary mt-2 w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-muted-foreground">
                {isLogin ? "New to Listoria?" : "Already have an account?"}{" "}
                <button type="button" onClick={() => setIsLogin(!isLogin)} className="font-semibold text-link underline-offset-4 hover:underline">
                  {isLogin ? "Create an account" : "Sign in"}
                </button>
              </p>
            </div>
          </div>

          {/* Visual */}
          <div className="relative hidden min-h-[640px] lg:block">
            <img src={authImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-12 text-primary-foreground">
              <p className="font-display text-3xl font-semibold leading-tight">Your favorite places, all in one account.</p>
              <ul className="mt-8 space-y-3 text-white/85">
                {["Save places to compare later", "Share honest reviews", "List your own business"].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
