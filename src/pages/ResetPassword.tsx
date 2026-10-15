import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import SEO from "@/components/SEO";
import AuthLayout from "@/components/AuthLayout";
import PasswordField from "@/components/PasswordField";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { authErrorMessage, isStrongPassword } from "@/lib/validation";

const ResetPassword = () => {
  const { user, loading, clearRecovery } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isStrongPassword(password)) next.password = "Use at least 8 characters, including a letter and a number.";
    else if (confirm !== password) next.confirm = "Passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) {
      setErrors({ form: authErrorMessage(error, "update") });
      return;
    }
    clearRecovery();
    toast({ title: "Password updated", description: "You're signed in with your new password." });
    navigate("/account", { replace: true });
  };

  return (
    <AuthLayout>
      <SEO title="Choose a new password — Listoria" description="Set a new password for your Listoria account." canonical="/auth/reset" />
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary">
        <KeyRound className="h-6 w-6 text-link" />
      </span>

      {loading ? (
        <div className="mt-10 flex items-center gap-3 text-muted-foreground" role="status">
          <Loader2 className="h-5 w-5 animate-spin" /> Checking your link…
        </div>
      ) : !user ? (
        <>
          <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.02em]">This link has expired</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Password reset links work once and only for a limited time. Request a fresh one and use the newest email.
          </p>
          <Link to="/auth?mode=forgot" className="btn-primary mt-8 w-full">Request a new link</Link>
        </>
      ) : (
        <>
          <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.02em]">Choose a new password</h1>
          <p className="mt-3 text-muted-foreground">
            For <span className="font-semibold text-foreground">{user.email}</span>. You'll stay signed in on this device.
          </p>
          {errors.form && <p role="alert" className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">{errors.form}</p>}
          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            <PasswordField id="new-password" label="New password" value={password} onChange={setPassword} autoComplete="new-password" error={errors.password} showStrength />
            <PasswordField id="confirm-password" label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" error={errors.confirm} />
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Saving…" : "Save new password"}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
};

export default ResetPassword;
