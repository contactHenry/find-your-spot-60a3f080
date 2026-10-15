import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/listoria-logo.png";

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
    } catch (err: any) {
      console.error("Auth error:", err);
      const msg = err?.message?.toLowerCase?.() ?? "";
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
    <div className="min-h-screen bg-background">
      <SEO
        title={isLogin ? "Sign in — Listoria" : "Create account — Listoria"}
        description={
          isLogin
            ? "Sign in to Listoria to save favorites, leave reviews, and manage your bookings on the editorial directory of top-rated places."
            : "Create a Listoria account to discover top-rated restaurants, stays and experiences, save favorites, and leave reviews."
        }
        canonical="/auth"
      />
      <Navbar />
      <div className="container mx-auto flex items-center justify-center px-4 py-24">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-2">
            <div className="mx-auto mb-4 flex h-16 w-fit items-center justify-center rounded-lg bg-primary px-5">
              <img src={logo} alt="Listoria" className="h-10 w-auto" width={141} height={40} />
            </div>
            <h1 className="font-display text-3xl font-bold">{isLogin ? "Welcome Back" : "Create Account"}</h1>
            <p className="text-sm text-muted-foreground">
              {isLogin ? "Sign in to save favorites and leave reviews" : "Join to start discovering great places"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" className="h-11 rounded-xl" />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className="h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" minLength={6} className="h-11 rounded-xl" />
            </div>
            <Button type="submit" className="w-full h-11 rounded-full text-sm font-medium" disabled={loading}>
              {loading ? "Loading…" : isLogin ? "Sign In" : "Sign Up"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-link underline-offset-4 hover:underline font-medium">
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
