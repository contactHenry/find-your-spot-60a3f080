import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Building2, ChevronRight, Heart, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import PageHeader from "@/components/PageHeader";
import PasswordField from "@/components/PasswordField";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { useToast } from "@/hooks/use-toast";
import { authErrorMessage, isStrongPassword } from "@/lib/validation";

const Panel = ({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) => (
  <section className="surface grid gap-8 p-7 md:grid-cols-[260px_1fr] md:p-9">
    <div>
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {description && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>}
    </div>
    <div className="min-w-0">{children}</div>
  </section>
);

const Account = () => {
  const { user, displayName, isAdmin, refreshProfile, signOut } = useAuth();
  const { favoriteIds } = useFavorites();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(displayName);
  const [savingName, setSavingName] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwErrors, setPwErrors] = useState<{ password?: string; confirm?: string }>({});
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => setName(displayName), [displayName]);

  const { data: applications = [] } = useQuery({
    queryKey: ["property-submissions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("property_submissions").select("id, status").eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
  });

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!user || !trimmed || trimmed === displayName) return;
    setSavingName(true);
    const [{ error: profileError }, { error: authError }] = await Promise.all([
      supabase.from("profiles").update({ name: trimmed }).eq("user_id", user.id),
      supabase.auth.updateUser({ data: { name: trimmed } }),
    ]);
    setSavingName(false);
    if (profileError || authError) {
      toast({ title: "Couldn't update your name", description: "Please try again.", variant: "destructive" });
      return;
    }
    await refreshProfile();
    toast({ title: "Name updated" });
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof pwErrors = {};
    if (!isStrongPassword(password)) next.password = "Use at least 8 characters, including a letter and a number.";
    else if (confirm !== password) next.confirm = "Passwords don't match.";
    setPwErrors(next);
    if (Object.keys(next).length) return;
    setSavingPw(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSavingPw(false);
    if (error) {
      toast({ title: "Couldn't change your password", description: authErrorMessage(error, "update"), variant: "destructive" });
      return;
    }
    setPassword("");
    setConfirm("");
    toast({ title: "Password changed" });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const pending = applications.filter((a) => a.status === "pending").length;
  const shortcuts = [
    { to: "/favorites", icon: Heart, label: "Favorites", detail: `${favoriteIds.length} saved` },
    { to: "/list-your-property#apply", icon: Building2, label: "Your listing applications", detail: applications.length ? `${applications.length} total · ${pending} in review` : "None yet" },
    ...(isAdmin ? [{ to: "/admin", icon: ShieldCheck, label: "Admin", detail: "Review applications and messages" }] : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="Your account — Listoria" description="Manage your Listoria profile, password and saved places." canonical="/account" />
      <Navbar />
      <main className="page-container flex-1 pb-24">
        <PageHeader
          eyebrow="Account"
          title={`Hi, ${displayName.split(" ")[0] || "there"}`}
          subtitle={user?.created_at ? `Member since ${format(new Date(user.created_at), "MMMM yyyy")}.` : undefined}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((s) => (
            <Link key={s.to} to={s.to} className="surface group flex items-center gap-4 p-5 transition-shadow hover:shadow-soft">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
                <s.icon className="h-5 w-5 text-link" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{s.label}</span>
                <span className="block truncate text-sm text-muted-foreground">{s.detail}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>

        <div className="mt-10 space-y-6">
          <Panel title="Profile" description="Your name appears on reviews you post.">
            <form onSubmit={saveName} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="account-name" className="field-label">Full name</label>
                <input id="account-name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
              </div>
              <div>
                <label htmlFor="account-email" className="field-label">Email</label>
                <input id="account-email" className="field bg-secondary text-muted-foreground" value={user?.email ?? ""} readOnly aria-readonly="true" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={savingName || !name.trim() || name.trim() === displayName} className="btn-primary">
                  {savingName && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
                </button>
              </div>
            </form>
          </Panel>

          <Panel title="Password" description="Use at least 8 characters with a letter and a number.">
            <form onSubmit={savePassword} noValidate className="grid gap-5 sm:grid-cols-2">
              <PasswordField id="account-password" label="New password" value={password} onChange={setPassword} autoComplete="new-password" error={pwErrors.password} showStrength />
              <PasswordField id="account-confirm" label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" error={pwErrors.confirm} />
              <div className="sm:col-span-2">
                <button type="submit" disabled={savingPw || !password} className="btn-primary">
                  {savingPw && <Loader2 className="h-4 w-4 animate-spin" />} Update password
                </button>
              </div>
            </form>
          </Panel>

          <Panel title="Session & data" description="Sign out on this device, or ask us to delete your account and data.">
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleSignOut} className="btn-outline">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
              <Link to="/info/privacy#contact-form-heading" className="btn-outline">Request account deletion</Link>
            </div>
          </Panel>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Account;
