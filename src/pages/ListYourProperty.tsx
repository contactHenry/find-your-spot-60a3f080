import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight, BadgeCheck, Camera, Check, ClipboardList, Clock, Heart, Loader2, Map, MessageSquareText,
  Navigation, Search, Star, UserPlus, XCircle,
} from "lucide-react";
import { format } from "date-fns";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import ListingPreview from "@/components/ListingPreview";
import PhotoUpload from "@/components/PhotoUpload";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { fetchCategories, fetchListings } from "@/lib/supabase-queries";
import { cn } from "@/lib/utils";
import collageMain from "@/assets/hero-bg-2.jpg";
import collageSide from "@/assets/offer-room.jpg";

const CATEGORY_IMAGES: Record<string, string> = {
  sparkles: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=600&fit=crop",
  coffee: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=800&h=600&fit=crop",
  dumbbell: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&h=600&fit=crop",
  wrench: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&h=600&fit=crop",
  utensils: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop",
};

const STEPS = [
  { icon: UserPlus, title: "Create your account", body: "Sign up with your business email so we can reach you about your listing." },
  { icon: ClipboardList, title: "Submit your details", body: "Name, category, location, starting price, a short description and one great photo." },
  { icon: Clock, title: "We review it", body: "Our team checks every application for accuracy. You can follow its status on this page." },
  { icon: BadgeCheck, title: "Go live", body: "Once approved, your listing appears in search, on the map and in its category collection." },
];

const FEATURES = [
  { icon: Camera, title: "Photo-first page", body: "A large hero photo, your description and the essentials guests look for." },
  { icon: Star, title: "Ratings & reviews", body: "Guests leave reviews that help others choose with confidence." },
  { icon: Search, title: "Search & categories", body: "Found by what you offer, where you are, rating and price." },
  { icon: Map, title: "Map placement", body: "Shown on the map view so nearby guests can find you by area." },
  { icon: Navigation, title: "Directions & sharing", body: "One-tap directions and a share button on every listing." },
  { icon: Heart, title: "Saved to favorites", body: "Guests can save your listing and come back to it on any device." },
];

const FAQ = [
  { q: "Which businesses can apply?", a: "Restaurants, coffee shops and cafés, beauty and spa, fitness and wellness studios, and home-service professionals. If you're not sure your business fits, apply anyway — or send us a message." },
  { q: "What do I need to apply?", a: "Your business name, category, city or neighborhood, a starting price, a short description and one photo. A website and phone number are optional but help guests." },
  { q: "How long does review take?", a: "We review applications in the order they arrive. The status of each application is shown on this page, so you'll always know where it stands." },
  { q: "What makes a good listing photo?", a: "A bright, landscape photo of your space, food or work — at least 1200px wide, without text or logos on top. JPG, PNG or WebP, up to 5 MB." },
  { q: "Can I update my listing after it goes live?", a: "Yes. Send us a message with the Listing topic and tell us what to change." },
];

const EMPTY_FORM = { business_name: "", category_id: "", location: "", starting_price: "", website: "", phone: "", description: "" };
type FormState = typeof EMPTY_FORM;
type Errors = Partial<Record<keyof FormState | "photo", string>>;

const validate = (f: FormState, photo: File | null) => {
  const errors: Errors = {};
  if (f.business_name.trim().length < 2) errors.business_name = "Enter your business name.";
  if (!f.category_id) errors.category_id = "Choose a category.";
  if (f.location.trim().length < 2) errors.location = "Enter a city or neighborhood.";
  if (!/^\$?\s?\d+(\.\d{1,2})?$/.test(f.starting_price.trim())) errors.starting_price = "Enter a starting price, like $25.";
  if (f.description.trim().length < 20) errors.description = "Tell guests a little more (at least 20 characters).";
  if (f.website && !/^https?:\/\/\S+\.\S+/i.test(f.website.trim())) errors.website = "Use a full address starting with https://";
  if (!photo) errors.photo = "Add a photo — it's the first thing guests see.";
  return errors;
};

const STATUS = {
  pending: { label: "In review", icon: Clock, className: "bg-accent/20 text-foreground" },
  approved: { label: "Live", icon: Check, className: "bg-offer/20 text-foreground" },
  rejected: { label: "Declined", icon: XCircle, className: "bg-destructive/10 text-destructive" },
} as const;

const ListYourProperty = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const { data: listings = [] } = useQuery({ queryKey: ["listings", "home"], queryFn: () => fetchListings({ sort: "rating" }) });

  const example = listings[0];
  const second = listings.find((l) => l.category_id !== example?.category_id);
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of listings) counts[l.category_id] = (counts[l.category_id] ?? 0) + 1;
    return counts;
  }, [listings]);

  const { data: submissions = [] } = useQuery({
    queryKey: ["property-submissions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("property_submissions")
        .select("id, business_name, location, status, created_at, listing_id, image_url, categories(name)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const submit = useMutation({
    mutationFn: async ({ f, file }: { f: FormState; file: File }) => {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${user!.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("listing-photos").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      const { data: publicUrl } = supabase.storage.from("listing-photos").getPublicUrl(path);
      const price = f.starting_price.trim().replace(/^\$?\s?/, "$");
      const { error } = await supabase.from("property_submissions").insert({
        business_name: f.business_name.trim(),
        category_id: f.category_id,
        location: f.location.trim(),
        starting_price: price,
        website: f.website.trim() || null,
        phone: f.phone.trim() || null,
        description: f.description.trim(),
        image_url: publicUrl.publicUrl,
      });
      if (error) {
        await supabase.storage.from("listing-photos").remove([path]);
        throw error;
      }
    },
    onSuccess: () => {
      setForm(EMPTY_FORM);
      setPhoto(null);
      queryClient.invalidateQueries({ queryKey: ["property-submissions"] });
      toast({ title: "Application received", description: "We'll review it and update its status on this page." });
      document.getElementById("your-applications")?.scrollIntoView({ behavior: "smooth", block: "center" });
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
    const found = validate(form, photo);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    submit.mutate({ f: form, file: photo! });
  };

  const fieldError = (key: keyof Errors) =>
    errors[key] ? <p id={`${key}-error`} role="alert" className="mt-2 text-sm text-destructive">{errors[key]}</p> : null;
  const aria = (key: keyof FormState) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
    className: cn("field", errors[key] && "border-destructive"),
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="List your property — Listoria"
        description="Put your restaurant, café, studio or service in front of guests who are ready to go. See how listing works and apply in minutes."
        canonical="/list-your-property"
      />
      <Navbar />

      {/* Hero */}
      <section className="page-container grid items-center gap-14 pb-20 pt-14 md:pt-20 lg:grid-cols-2 lg:gap-16 lg:pb-28">
        <div>
          <p className="eyebrow">For businesses</p>
          <h1 className="mt-5 font-display text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.03em] md:text-6xl">
            Get discovered by guests near you
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            List your restaurant, café, studio or service on Listoria — the directory people use to find their next favorite place.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#apply" className="btn-primary h-12 px-6">Start your application <ArrowRight className="h-4 w-4" /></a>
            <a href="#how-it-works" className="btn-outline h-12 px-6">How listing works</a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-muted-foreground">
            {["Reviewed by our team", "Live in search and on the map", "Apply in a few minutes"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-offer" strokeWidth={3} /> {t}</li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="grid grid-cols-[1.5fr_1fr] gap-4">
            <img src={collageMain} alt="A busy restaurant dining room" className="aspect-[4/5] w-full rounded-2xl object-cover" />
            <div className="flex flex-col gap-4 pt-12">
              <img src={collageSide} alt="A calm, sunlit guest room" className="aspect-square w-full rounded-2xl object-cover" />
              {categories.length > 0 && (
                <div className="rounded-2xl border border-border/80 bg-card p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Categories</p>
                  <p className="mt-2 font-display text-2xl font-semibold">{categories.length}</p>
                  <p className="text-sm text-muted-foreground">ways for guests to find you</p>
                </div>
              )}
            </div>
          </div>
          {example && (
            <ListingPreview
              className="absolute -bottom-14 -left-4 hidden w-56 sm:block lg:-left-12"
              listing={{ title: example.title, location: example.location, image_url: example.image_url, rating: Number(example.rating), price_range: example.price_range, category: example.categories?.name }}
              label="Example listing"
            />
          )}
        </div>
      </section>

      <main className="flex-1">
        {/* How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-24 border-y border-border/70 bg-card">
          <div className="page-container section">
            <SectionHeading id="how-heading" eyebrow="How it works" title="From application to live listing in four steps" subtitle="Tell us about your place and we'll take it from there. You can follow every step on this page." />
            <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative">
                  {i < STEPS.length - 1 && <span className="absolute left-14 right-0 top-6 hidden h-px bg-border lg:block" aria-hidden="true" />}
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Step {i + 1}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2.5 leading-relaxed text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What you get */}
        <section aria-labelledby="features-heading" className="page-container section">
          <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            <div className="relative order-last flex justify-center rounded-2xl bg-secondary/70 px-6 py-14 lg:order-first">
              {example ? (
                <div className="relative md:-translate-x-12">
                  {second && (
                    <ListingPreview
                      className="absolute -right-32 top-10 hidden w-60 md:block"
                      listing={{ title: second.title, location: second.location, image_url: second.image_url, rating: Number(second.rating), price_range: second.price_range, category: second.categories?.name }}
                    />
                  )}
                  <ListingPreview
                    className="relative z-10 w-72 shadow-lift"
                    listing={{ title: example.title, location: example.location, image_url: example.image_url, rating: Number(example.rating), price_range: example.price_range, category: example.categories?.name }}
                  />
                </div>
              ) : (
                <div className="h-80 w-72 animate-pulse rounded-2xl bg-muted" />
              )}
            </div>
            <div>
              <SectionHeading id="features-heading" eyebrow="What you get" title="A listing that does the selling for you" className="mb-10" />
              <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
                {FEATURES.map((f) => (
                  <div key={f.title}>
                    <f.icon className="h-5 w-5 text-link" />
                    <h3 className="mt-3 font-semibold">{f.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{f.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Who it's for */}
        <section aria-labelledby="who-heading" className="page-container section pt-0">
          <SectionHeading id="who-heading" eyebrow="Who it's for" title="Built for local businesses" subtitle="Join the places already listed across these categories." />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {categories.map((c) => (
              <div key={c.id} className="group relative aspect-[3/4] overflow-hidden rounded-2xl">
                <img src={CATEGORY_IMAGES[c.icon] ?? CATEGORY_IMAGES.sparkles} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="font-display text-lg font-semibold leading-tight">{c.name}</p>
                  {categoryCounts[c.id] !== undefined && <p className="mt-1 text-sm text-white/75">{categoryCounts[c.id]} listed</p>}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Apply */}
        <section id="apply" aria-labelledby="apply-heading" className="scroll-mt-24 border-t border-border/70 bg-card">
          <div className="page-container section grid gap-14 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <div>
              <p className="eyebrow">Apply</p>
              <h2 id="apply-heading" className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] md:text-[2.75rem]">Tell us about your place</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
                Every application is reviewed before it goes live, which keeps Listoria trustworthy for guests and fair for businesses.
              </p>

              {user && submissions.length > 0 && (
                <div id="your-applications" className="mt-10">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your applications</h3>
                  <ul className="mt-4 space-y-3">
                    {submissions.map((sub) => {
                      const status = STATUS[sub.status as keyof typeof STATUS] ?? STATUS.pending;
                      return (
                        <li key={sub.id} className="flex items-center gap-4 rounded-xl border border-border bg-background p-3 pr-4">
                          {sub.image_url ? (
                            <img src={sub.image_url} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                          ) : (
                            <span className="h-14 w-14 shrink-0 rounded-lg bg-muted" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">{sub.business_name}</p>
                            <p className="mt-0.5 truncate text-sm text-muted-foreground">
                              {(sub.categories as { name: string } | null)?.name} · {format(new Date(sub.created_at), "MMM d")}
                            </p>
                          </div>
                          {sub.status === "approved" && sub.listing_id ? (
                            <Link to={`/listing/${sub.listing_id}`} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold hover:underline", status.className)}>
                              <status.icon className="h-3.5 w-3.5" /> View live
                            </Link>
                          ) : (
                            <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold", status.className)}>
                              <status.icon className="h-3.5 w-3.5" /> {status.label}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="mt-10 flex items-start gap-3 rounded-xl bg-secondary/70 p-5 text-sm leading-relaxed text-muted-foreground">
                <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-link" />
                <p>Questions before you apply? <Link to="/info/contact" className="font-semibold text-foreground underline underline-offset-2">Send us a message</Link> and choose the Listing topic.</p>
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-background p-6 md:p-9">
              {loading ? (
                <div className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : !user ? (
                <div className="flex flex-col items-start gap-5 py-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary"><UserPlus className="h-5 w-5 text-link" /></span>
                  <h3 className="font-display text-2xl font-semibold">Create an account to apply</h3>
                  <p className="text-muted-foreground">Your account lets you follow your application and manage your listing once it's live.</p>
                  <div className="flex flex-wrap gap-3">
                    <Link to="/auth?mode=register&redirect=%2Flist-your-property%23apply" className="btn-primary">Create an account</Link>
                    <Link to="/auth?mode=signin&redirect=%2Flist-your-property%23apply" className="btn-outline">I already have one</Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="grid gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="photo" className="field-label">Cover photo</label>
                    <PhotoUpload file={photo} onChange={(f) => { setPhoto(f); if (f) setErrors((er) => ({ ...er, photo: undefined })); }} error={errors.photo} onError={(m) => setErrors((er) => ({ ...er, photo: m ?? undefined }))} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="business_name" className="field-label">Business name</label>
                    <input id="business_name" value={form.business_name} onChange={set("business_name")} maxLength={120} placeholder="e.g. Cedar & Crema" {...aria("business_name")} />
                    {fieldError("business_name")}
                  </div>
                  <div>
                    <label htmlFor="category_id" className="field-label">Category</label>
                    <select id="category_id" value={form.category_id} onChange={set("category_id")} {...aria("category_id")}>
                      <option value="">Choose a category</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {fieldError("category_id")}
                  </div>
                  <div>
                    <label htmlFor="location" className="field-label">City or neighborhood</label>
                    <input id="location" value={form.location} onChange={set("location")} maxLength={120} placeholder="e.g. Pearl District, Portland" {...aria("location")} />
                    {fieldError("location")}
                  </div>
                  <div>
                    <label htmlFor="starting_price" className="field-label">Starting price</label>
                    <input id="starting_price" inputMode="decimal" value={form.starting_price} onChange={set("starting_price")} maxLength={12} placeholder="e.g. $25" {...aria("starting_price")} />
                    {fieldError("starting_price")}
                  </div>
                  <div>
                    <label htmlFor="phone" className="field-label">Phone <span className="font-normal text-muted-foreground">(optional)</span></label>
                    <input id="phone" type="tel" autoComplete="tel" className="field" value={form.phone} onChange={set("phone")} maxLength={40} placeholder="+1 555 010 0000" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="website" className="field-label">Website <span className="font-normal text-muted-foreground">(optional)</span></label>
                    <input id="website" type="url" value={form.website} onChange={set("website")} maxLength={300} placeholder="https://" {...aria("website")} />
                    {fieldError("website")}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="description" className="field-label">Describe your place</label>
                    <textarea id="description" rows={5} value={form.description} onChange={set("description")} maxLength={1000} placeholder="What makes it special? What should guests expect?" {...aria("description")} className={cn("field h-auto resize-none py-3 leading-relaxed", errors.description && "border-destructive")} />
                    <div className="mt-2 flex justify-between gap-4">
                      <span>{fieldError("description")}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{form.description.length}/1000</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 border-t border-border pt-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">By applying you confirm the details are accurate and you're authorized to list this business.</p>
                    <button type="submit" disabled={submit.isPending} className="btn-primary shrink-0">
                      {submit.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                      {submit.isPending ? "Submitting…" : "Submit application"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="page-container section">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <SectionHeading id="faq-heading" eyebrow="FAQ" title="Questions, answered" subtitle="Anything else? Our contact form goes straight to the team." className="md:flex-col md:items-start" />
            <Accordion type="single" collapsible className="divide-y divide-border border-y border-border">
              {FAQ.map((item, i) => (
                <AccordionItem key={item.q} value={`faq-${i}`} className="border-0">
                  <AccordionTrigger className="py-6 text-left font-display text-lg font-semibold hover:no-underline">{item.q}</AccordionTrigger>
                  <AccordionContent className="pb-6 text-[15px] leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ListYourProperty;
