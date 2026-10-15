import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Clock, Loader2, XCircle } from "lucide-react";
import { format } from "date-fns";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { fetchCategories } from "@/lib/supabase-queries";
import { cn } from "@/lib/utils";

const STEPS = [
  { title: "Create your account", body: "Sign up with your business email so we can reach you about your listing." },
  { title: "Tell us about the place", body: "Category, neighborhood, starting price and a short description are all it takes." },
  { title: "Go live", body: "Once reviewed, your listing appears in search, on the map and in category collections." },
];

const PERKS = [
  "Appear in search, the map view and Trending Categories",
  "Collect reviews and ratings from the community",
  "Guests get one-tap directions and sharing from your page",
  "Get featured in Offers and member collections",
];

const EMPTY_FORM = { business_name: "", category_id: "", location: "", starting_price: "", website: "", phone: "", description: "" };
type FormState = typeof EMPTY_FORM;

const validate = (f: FormState) => {
  const errors: Partial<Record<keyof FormState, string>> = {};
  if (f.business_name.trim().length < 2) errors.business_name = "Enter your business name.";
  if (!f.category_id) errors.category_id = "Choose a category.";
  if (f.location.trim().length < 2) errors.location = "Enter a city or neighborhood.";
  if (f.description.trim().length < 20) errors.description = "Tell guests a little more (at least 20 characters).";
  if (f.website && !/^https?:\/\/\S+\.\S+/i.test(f.website.trim())) errors.website = "Use a full address starting with https://";
  return errors;
};

const STATUS = {
  pending: { label: "In review", icon: Clock, className: "bg-accent/20 text-foreground" },
  approved: { label: "Approved", icon: Check, className: "bg-offer/20 text-foreground" },
  rejected: { label: "Not approved", icon: XCircle, className: "bg-destructive/10 text-destructive" },
} as const;

const ListYourProperty = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const { data: submissions = [] } = useQuery({
    queryKey: ["property-submissions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("property_submissions")
        .select("id, business_name, location, status, created_at, categories(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const submit = useMutation({
    mutationFn: async (f: FormState) => {
      const { error } = await supabase.from("property_submissions").insert({
        business_name: f.business_name.trim(),
        category_id: f.category_id,
        location: f.location.trim(),
        starting_price: f.starting_price.trim() || null,
        website: f.website.trim() || null,
        phone: f.phone.trim() || null,
        description: f.description.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setForm(EMPTY_FORM);
      queryClient.invalidateQueries({ queryKey: ["property-submissions"] });
      toast({ title: "Application received", description: "We'll review it and update its status on this page." });
    },
    onError: (err) => {
      console.error("Property submission failed:", err);
      toast({ title: "Couldn't send your application", description: "Please check the form and try again.", variant: "destructive" });
    },
  });

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    submit.mutate(form);
  };

  const fieldError = (key: keyof FormState) =>
    errors[key] ? <p id={`${key}-error`} role="alert" className="mt-2 text-sm text-destructive">{errors[key]}</p> : null;
  const aria = (key: keyof FormState) => ({ "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${key}-error` : undefined });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="List your property — Listoria"
        description="Put your restaurant, café, studio or service in front of guests who are ready to go. Apply to list on Listoria in minutes."
        canonical="/list-your-property"
      />
      <Navbar />

      <section className="bg-primary text-primary-foreground">
        <div className="page-container grid gap-12 pb-20 pt-14 md:pb-28 md:pt-20 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-accent">For businesses</p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] tracking-[-0.03em] md:text-7xl">
              Get discovered by guests near you
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75 md:text-xl">
              List your restaurant, café, studio or service where people come to find their next favorite place.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#apply" className="btn-accent h-14 px-7 text-base">Start your application</a>
              <a href="#how-it-works" className="inline-flex h-14 items-center rounded-full border border-white/25 px-7 font-semibold transition-colors hover:bg-white/10">How it works</a>
            </div>
          </div>
          <ul className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
            {PERKS.map((perk) => (
              <li key={perk} className="flex gap-3 text-white/85">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="page-container flex-1 pb-24">
        <section id="how-it-works" aria-labelledby="how-heading" className="section scroll-mt-24">
          <p className="eyebrow">How it works</p>
          <h2 id="how-heading" className="mt-3 font-display text-3xl font-semibold md:text-[2.75rem]">Three steps to going live</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="surface p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary font-display text-lg font-semibold text-primary-foreground">{i + 1}</span>
                <h3 className="mt-6 font-display text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="apply" aria-labelledby="apply-heading" className="scroll-mt-24 pt-6">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="eyebrow">Apply</p>
              <h2 id="apply-heading" className="mt-3 font-display text-3xl font-semibold md:text-[2.75rem]">Tell us about your place</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
                Our team reviews every application to keep Listoria trustworthy. You'll see the status of each application here.
              </p>

              {user && submissions.length > 0 && (
                <div className="mt-10">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your applications</h3>
                  <ul className="mt-4 space-y-3">
                    {submissions.map((sub) => {
                      const status = STATUS[sub.status as keyof typeof STATUS] ?? STATUS.pending;
                      return (
                        <li key={sub.id} className="surface flex items-center justify-between gap-4 p-5">
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{sub.business_name}</p>
                            <p className="mt-0.5 truncate text-sm text-muted-foreground">
                              {(sub.categories as { name: string } | null)?.name} · {sub.location} · {format(new Date(sub.created_at), "MMM d")}
                            </p>
                          </div>
                          <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", status.className)}>
                            <status.icon className="h-3.5 w-3.5" /> {status.label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <div className="surface p-7 md:p-10">
              {!loading && !user ? (
                <div className="flex flex-col items-start gap-6 py-6">
                  <h3 className="font-display text-2xl font-semibold">Create an account to apply</h3>
                  <p className="text-muted-foreground">We use your account to keep you updated on your application and let you manage your listing.</p>
                  <div className="flex flex-wrap gap-3">
                    <Link to="/auth?mode=register&redirect=%2Flist-your-property%23apply" className="btn-primary">Create an account</Link>
                    <Link to="/auth?mode=signin&redirect=%2Flist-your-property%23apply" className="btn-outline">I already have one</Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="grid gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="business_name" className="field-label">Business name</label>
                    <input id="business_name" className="field" value={form.business_name} onChange={set("business_name")} maxLength={120} placeholder="e.g. Cedar & Crema" {...aria("business_name")} />
                    {fieldError("business_name")}
                  </div>
                  <div>
                    <label htmlFor="category_id" className="field-label">Category</label>
                    <select id="category_id" className="field" value={form.category_id} onChange={set("category_id")} {...aria("category_id")}>
                      <option value="">Choose a category</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {fieldError("category_id")}
                  </div>
                  <div>
                    <label htmlFor="location" className="field-label">City or neighborhood</label>
                    <input id="location" className="field" value={form.location} onChange={set("location")} maxLength={120} placeholder="e.g. Pearl District, Portland" {...aria("location")} />
                    {fieldError("location")}
                  </div>
                  <div>
                    <label htmlFor="starting_price" className="field-label">Starting price <span className="font-normal text-muted-foreground">(optional)</span></label>
                    <input id="starting_price" className="field" value={form.starting_price} onChange={set("starting_price")} maxLength={20} placeholder="e.g. $25" />
                  </div>
                  <div>
                    <label htmlFor="phone" className="field-label">Phone <span className="font-normal text-muted-foreground">(optional)</span></label>
                    <input id="phone" type="tel" autoComplete="tel" className="field" value={form.phone} onChange={set("phone")} maxLength={40} placeholder="+1 555 010 0000" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="website" className="field-label">Website <span className="font-normal text-muted-foreground">(optional)</span></label>
                    <input id="website" type="url" className="field" value={form.website} onChange={set("website")} maxLength={300} placeholder="https://" {...aria("website")} />
                    {fieldError("website")}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="description" className="field-label">Describe your place</label>
                    <textarea id="description" rows={5} className="field h-auto resize-none py-3 leading-relaxed" value={form.description} onChange={set("description")} maxLength={1000} placeholder="What makes it special? What should guests expect?" {...aria("description")} />
                    <div className="mt-2 flex justify-between gap-4">
                      <span>{fieldError("description")}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{form.description.length}/1000</span>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={submit.isPending} className="btn-primary w-full sm:w-auto">
                      {submit.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                      {submit.isPending ? "Sending…" : "Submit application"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ListYourProperty;
