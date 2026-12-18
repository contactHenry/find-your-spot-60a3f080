import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import SEO from "@/components/SEO";
import AuthLayout from "@/components/AuthLayout";
import PasswordField from "@/components/PasswordField";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { authErrorMessage, isEmail, isStrongPassword } from "@/lib/validation";
import { oauthReturnPath } from "@/lib/oauth-return-path";

type Mode = "signin" | "register" | "forgot";
type Sent = { kind: "confirm" | "reset"; email: string } | null;

// Only follow same-origin, path-relative redirects.
const safeRedirect = (value: string | null) => {
  const path = oauthReturnPath(value);
  return path.startsWith("/auth") ? "/" : path;
};

const RESEND_COOLDOWN = 60;

const Notice = ({ tone, children }: { tone: "error" | "info"; children: React.ReactNode }) => (
  <div
    role={tone === "error" ? "alert" : "status"}
    className={cn(
      "flex gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed",
      tone === "error" ? "border-destructive/30 bg-destructive/5 text-foreground" : "border-border bg-secondary text-foreground",
    )}
  >
    <AlertCircle className={cn("mt-0.5 h-4 w-4 shrink-0", tone === "error" ? "text-destructive" : "text-link")} />
    <div className="min-w-0 flex-1">{children}</div>
  </div>
);

const Auth = () => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading, recovering } = useAuth();

  const rawMode = params.get("mode");
  const mode: Mode = rawMode === "register" || rawMode === "forgot" ? rawMode : "signin";
  const redirectTo = safeRedirect(params.get("redirect"));
  const linkError = (location.state as { linkError?: string } | null)?.linkError ?? null;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [unconfirmed, setUnconfirmed] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [resentAt, setResentAt] = useState<number | null>(null);

  // Signed-in visitors don't belong here (except mid password-reset).
  useEffect(() => {
    if (!authLoading && user && !recovering) navigate(redirectTo, { replace: true });
  }, [authLoading, user, recovering, redirectTo, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const setMode = (next: Mode) => {
    const p = new URLSearchParams(params);
    p.set("mode", next);
    setParams(p, { replace: true, state: null });
    setFormError(null);
    setFieldErrors({});
    setUnconfirmed(null);
    setSent(null);
    setPassword("");
    setConfirm("");
  };

  const emailRedirect = `${window.location.origin}${redirectTo}`;

  const resend = async (kind: "confirm" | "reset", address: string) => {
    if (cooldown > 0) return;
    setResending(true);
    const { error } =
      kind === "confirm"
        ? await supabase.auth.resend({ type: "signup", email: address, options: { emailRedirectTo: emailRedirect } })
        : await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/auth/reset` });
    setResending(false);
    if (error) {
      setFormError(authErrorMessage(error, kind === "confirm" ? "signup" : "reset"));
      return;
    }
    setResentAt(Date.now());
    setCooldown(RESEND_COOLDOWN);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (mode === "register" && !name.trim()) errors.name = "Tell us your name.";
    if (!isEmail(email.trim())) errors.email = "Enter a valid email address.";
    if (mode === "signin" && !password) errors.password = "Enter your password.";
    if (mode === "register") {
      if (!isStrongPassword(password)) errors.password = "Use at least 8 characters, including a letter and a number.";
      else if (confirm !== password) errors.confirm = "Passwords don't match.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setUnconfirmed(null);
    if (!validate()) return;
    const address = email.trim().toLowerCase();
    setSubmitting(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password });
        if (error) {
          if (error.message.toLowerCase().includes("email not confirmed")) setUnconfirmed(address);
          else setFormError(authErrorMessage(error, "signin"));
        }
        // On success the effect above redirects.
      } else if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: address,
          password,
          options: { data: { name: name.trim() }, emailRedirectTo: emailRedirect },
        });
        if (error) {
          setFormError(authErrorMessage(error, "signup"));
        } else if (data.user && data.user.identities?.length === 0) {
          // Supabase hides existing accounts behind a fake success; surface it kindly.
          setFormError("An account with this email already exists. Sign in, or reset your password if you've forgotten it.");
        } else if (!data.session) {
          setSent({ kind: "confirm", email: address });
          setCooldown(RESEND_COOLDOWN);
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/auth/reset` });
        if (error && /rate limit|security purposes/i.test(error.message)) setFormError(authErrorMessage(error, "reset"));
        // Always show the same confirmation so this form can't reveal who has an account.
        else {
          setSent({ kind: "reset", email: address });
          setCooldown(RESEND_COOLDOWN);
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      setFormError(authErrorMessage(err, mode === "register" ? "signup" : "signin"));
    } finally {
      setSubmitting(false);
    }
  };

  const titles: Record<Mode, { h: string; p: string; seo: string }> = {
    signin: { h: "Welcome back", p: "Sign in to see your favorites, reviews and applications.", seo: "Sign in — Listoria" },
    register: { h: "Create your account", p: "Save places, share reviews and list your business.", seo: "Create account — Listoria" },
    forgot: { h: "Reset your password", p: "Enter the email you signed up with and we'll send you a reset link.", seo: "Reset password — Listoria" },
  };

  if (sent) {
    return (
      <AuthLayout>
        <SEO title="Check your email — Listoria" description="Follow the link we emailed you to continue." canonical="/auth" />
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary">
          <MailCheck className="h-6 w-6 text-link" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.02em]">Check your email</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          {sent.kind === "confirm" ? "We sent a confirmation link to " : "If an account exists for "}
          <span className="font-semibold text-foreground">{sent.email}</span>
          {sent.kind === "confirm" ? ". Open it to activate your account — you'll be signed in automatically." : ", you'll get a link to choose a new password."}
        </p>
        <ul className="mt-8 space-y-2 rounded-xl bg-secondary px-5 py-4 text-sm text-muted-foreground">
          <li>• The email can take a minute to arrive.</li>
          <li>• Check your spam or promotions folder.</li>
          <li>• The link works once and expires after a while.</li>
        </ul>
        {formError && <div className="mt-6"><Notice tone="error">{formError}</Notice></div>}
        {resentAt && !formError && <p role="status" className="mt-6 text-sm font-medium text-foreground">A new link is on its way.</p>}
        <div className="mt-8 flex flex-col gap-3">
          <button type="button" onClick={() => resend(sent.kind, sent.email)} disabled={cooldown > 0 || resending} className="btn-primary w-full">
            {resending && <Loader2 className="h-4 w-4 animate-spin" />}
            {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend email"}
          </button>
          <button type="button" onClick={() => setMode("signin")} className="btn-outline w-full">
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </button>
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Wrong address?{" "}
          <button type="button" onClick={() => { setSent(null); }} className="font-semibold text-link hover:underline">Use a different email</button>
        </p>
      </AuthLayout>
    );
  }

  const t = titles[mode];

  return (
    <AuthLayout>
      <SEO title={t.seo} description={t.p} canonical="/auth" />

      {mode !== "forgot" && (
        <div role="tablist" aria-label="Account" className="mb-10 grid grid-cols-2 rounded-xl bg-secondary p-1">
          {(["signin", "register"] as const).map((m) => (
            <button
              key={m}
              role="tab"
              type="button"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={cn(
                "h-10 rounded-lg text-sm font-semibold transition-all",
                mode === m ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      )}
      {mode === "forgot" && (
        <button type="button" onClick={() => setMode("signin")} className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </button>
      )}

      <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">{t.h}</h1>
      <p className="mt-3 text-muted-foreground">{t.p}</p>

      <div className="mt-8 space-y-3">
        {linkError && <Notice tone="error">{linkError}</Notice>}
        {formError && <Notice tone="error">{formError}</Notice>}
        {unconfirmed && (
          <Notice tone="info">
            Your email isn't confirmed yet. Open the link we sent to <span className="font-semibold">{unconfirmed}</span>, or{" "}
            <button type="button" className="font-semibold text-link underline-offset-2 hover:underline disabled:opacity-60" disabled={cooldown > 0 || resending} onClick={() => resend("confirm", unconfirmed)}>
              {cooldown > 0 ? `resend in ${cooldown}s` : "send it again"}
            </button>
            .{resentAt && cooldown > 0 && " A new link is on its way."}
          </Notice>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {mode === "register" && (
          <div>
            <label htmlFor="name" className="field-label">Full name</label>
            <input id="name" className={cn("field", fieldErrors.name && "border-destructive")} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" maxLength={120} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "name-error" : undefined} />
            {fieldErrors.name && <p id="name-error" role="alert" className="mt-2 text-sm text-destructive">{fieldErrors.name}</p>}
          </div>
        )}
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" type="email" inputMode="email" className={cn("field", fieldErrors.email && "border-destructive")} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} />
          {fieldErrors.email && <p id="email-error" role="alert" className="mt-2 text-sm text-destructive">{fieldErrors.email}</p>}
        </div>
        {mode === "signin" && (
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Your password"
            error={fieldErrors.password}
            trailingLabel={<button type="button" onClick={() => setMode("forgot")} className="text-sm font-medium text-link hover:underline">Forgot password?</button>}
          />
        )}
        {mode === "register" && (
          <>
            <PasswordField id="password" label="Password" value={password} onChange={setPassword} autoComplete="new-password" placeholder="Create a password" error={fieldErrors.password} showStrength />
            <PasswordField id="confirm" label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" placeholder="Type it again" error={fieldErrors.confirm} />
          </>
        )}

        <button type="submit" className="btn-primary mt-2 w-full" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}
        </button>

        {mode === "register" && (
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            By creating an account you agree to our <Link to="/info/terms" className="underline underline-offset-2 hover:text-foreground">Terms of service</Link> and{" "}
            <Link to="/info/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy policy</Link>.
          </p>
        )}
      </form>

      {mode !== "forgot" && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {mode === "signin" ? "New to Listoria?" : "Already have an account?"}{" "}
          <button type="button" onClick={() => setMode(mode === "signin" ? "register" : "signin")} className="font-semibold text-link underline-offset-4 hover:underline">
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      )}
    </AuthLayout>
  );
};

export default Auth;
