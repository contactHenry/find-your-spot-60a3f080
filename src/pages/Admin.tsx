import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, formatDistanceToNow } from "date-fns";
import { Check, Copy, Download, ExternalLink, Globe, Inbox, Loader2, Mail, Phone, Store, Users, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Tab = "applications" | "messages" | "subscribers";
type Filter = "pending" | "approved" | "rejected" | "all";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-accent/20 text-foreground",
  approved: "bg-offer/20 text-foreground",
  rejected: "bg-destructive/10 text-destructive",
};
const STATUS_LABEL: Record<string, string> = { pending: "In review", approved: "Approved", rejected: "Declined" };
const TOPIC_LABEL: Record<string, string> = {
  general: "General", listing: "Listing", privacy: "Privacy", press: "Press", careers: "Careers", partnerships: "Partnerships",
};

const Admin = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("applications");
  const [filter, setFilter] = useState<Filter>("pending");
  const [confirming, setConfirming] = useState<{ id: string; name: string; action: "approve" | "reject" } | null>(null);

  const applications = useQuery({
    queryKey: ["admin", "applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("property_submissions")
        .select("*, categories(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const messages = useQuery({
    queryKey: ["admin", "messages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const subscribers = useQuery({
    queryKey: ["admin", "subscribers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const review = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "approve" | "reject" }) => {
      const { data, error } =
        action === "approve"
          ? await supabase.rpc("approve_submission", { _submission_id: id })
          : await supabase.rpc("reject_submission", { _submission_id: id });
      if (error) throw error;
      return data;
    },
    onSuccess: (_listingId, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      toast({
        title: action === "approve" ? "Listing published" : "Application declined",
        description: action === "approve" ? "It's now live in search and its category." : "The applicant will see the updated status.",
      });
    },
    onError: (err) => {
      toast({ title: "Couldn't update the application", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
    },
  });

  const apps = applications.data ?? [];
  const counts = useMemo(
    () => ({
      pending: apps.filter((a) => a.status === "pending").length,
      approved: apps.filter((a) => a.status === "approved").length,
      rejected: apps.filter((a) => a.status === "rejected").length,
      all: apps.length,
    }),
    [apps],
  );
  const visibleApps = filter === "all" ? apps : apps.filter((a) => a.status === filter);
  const subs = subscribers.data ?? [];

  const copyEmails = async () => {
    await navigator.clipboard.writeText(subs.map((s) => s.email).join(", "));
    toast({ title: `${subs.length} email${subs.length === 1 ? "" : "s"} copied` });
  };

  const exportCsv = () => {
    const rows = [["email", "source", "subscribed_at"], ...subs.map((s) => [s.email, s.source, s.created_at])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `listoria-subscribers-${format(new Date(), "yyyy-MM-dd")}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const TABS: { id: Tab; label: string; icon: typeof Store; count?: number }[] = [
    { id: "applications", label: "Applications", icon: Store, count: counts.pending },
    { id: "messages", label: "Messages", icon: Inbox, count: messages.data?.length },
    { id: "subscribers", label: "Subscribers", icon: Users, count: subs.length },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="Admin — Listoria" description="Review applications, messages and subscribers." canonical="/admin" />
      <Navbar />
      <main className="page-container flex-1 pb-24">
        <PageHeader eyebrow="Admin" title="Moderation" subtitle="Review business applications, read messages and manage the newsletter list." />

        <div role="tablist" aria-label="Admin sections" className="flex gap-1 overflow-x-auto border-b border-border">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 pb-3.5 pt-1 text-sm font-semibold transition-colors",
                tab === t.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <t.icon className="h-4 w-4" /> {t.label}
              {t.count ? <span className="rounded-full bg-secondary px-2 py-0.5 text-xs tabular-nums">{t.count}</span> : null}
            </button>
          ))}
        </div>

        <div className="pt-10">
          {tab === "applications" && (
            <>
              <div className="mb-8 flex flex-wrap gap-2">
                {(["pending", "approved", "rejected", "all"] as Filter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    aria-pressed={filter === f}
                    className={cn(
                      "h-9 rounded-lg border px-3.5 text-sm font-medium transition-colors",
                      filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30",
                    )}
                  >
                    {f === "all" ? "All" : STATUS_LABEL[f]} <span className="ml-1 opacity-70">{counts[f]}</span>
                  </button>
                ))}
              </div>

              {applications.isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              ) : visibleApps.length === 0 ? (
                <EmptyState icon={Store} title="Nothing here" description={filter === "pending" ? "No applications are waiting for review." : "No applications match this filter."} />
              ) : (
                <ul className="space-y-5">
                  {visibleApps.map((a) => (
                    <li key={a.id} className="surface grid overflow-hidden md:grid-cols-[240px_1fr]">
                      <div className="relative aspect-[4/3] bg-muted md:aspect-auto">
                        {a.image_url ? (
                          <img src={a.image_url} alt={a.business_name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">No photo</span>
                        )}
                      </div>
                      <div className="flex flex-col gap-5 p-6 md:p-7">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-xl font-semibold">{a.business_name}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {(a.categories as { name: string } | null)?.name ?? "No category"} · {a.location}
                              {a.starting_price ? ` · from ${a.starting_price}` : ""}
                            </p>
                          </div>
                          <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", STATUS_STYLE[a.status])}>{STATUS_LABEL[a.status] ?? a.status}</span>
                        </div>
                        <p className="leading-relaxed text-muted-foreground">{a.description}</p>
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                          {a.website && (
                            <a href={a.website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 hover:text-foreground">
                              <Globe className="h-4 w-4" /> {a.website.replace(/^https?:\/\//, "")}
                            </a>
                          )}
                          {a.phone && (
                            <a href={`tel:${a.phone}`} className="inline-flex items-center gap-1.5 hover:text-foreground">
                              <Phone className="h-4 w-4" /> {a.phone}
                            </a>
                          )}
                          <span>Submitted {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}</span>
                        </div>
                        <div className="mt-auto flex flex-wrap gap-3 border-t border-border pt-5">
                          {a.status === "pending" ? (
                            <>
                              <button
                                type="button"
                                className="btn-primary h-10 px-5"
                                disabled={!a.image_url || !a.category_id || review.isPending}
                                title={!a.image_url ? "A photo is required to publish" : undefined}
                                onClick={() => setConfirming({ id: a.id, name: a.business_name, action: "approve" })}
                              >
                                <Check className="h-4 w-4" /> Approve & publish
                              </button>
                              <button type="button" className="btn-outline h-10 px-5" disabled={review.isPending} onClick={() => setConfirming({ id: a.id, name: a.business_name, action: "reject" })}>
                                <X className="h-4 w-4" /> Decline
                              </button>
                              {!a.image_url && <span className="self-center text-sm text-muted-foreground">Needs a photo before it can go live.</span>}
                            </>
                          ) : a.listing_id ? (
                            <Link to={`/listing/${a.listing_id}`} className="btn-outline h-10 px-5">
                              <ExternalLink className="h-4 w-4" /> View live listing
                            </Link>
                          ) : (
                            <span className="text-sm text-muted-foreground">Reviewed {a.reviewed_at ? format(new Date(a.reviewed_at), "MMM d, yyyy") : ""}</span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {tab === "messages" && (
            messages.isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            ) : !messages.data?.length ? (
              <EmptyState icon={Inbox} title="No messages yet" description="Messages sent from the contact form appear here." />
            ) : (
              <ul className="space-y-4">
                {messages.data.map((m) => (
                  <li key={m.id} className="surface p-6 md:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{m.name}</p>
                        <p className="text-sm text-muted-foreground">{m.email} · {format(new Date(m.created_at), "MMM d, yyyy 'at' h:mm a")}</p>
                      </div>
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">{TOPIC_LABEL[m.topic] ?? m.topic}</span>
                    </div>
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">{m.message}</p>
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: your message to Listoria`)}`}
                      className="btn-outline mt-5 h-10 px-5"
                    >
                      <Mail className="h-4 w-4" /> Reply by email
                    </a>
                  </li>
                ))}
              </ul>
            )
          )}

          {tab === "subscribers" && (
            subscribers.isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            ) : !subs.length ? (
              <EmptyState icon={Users} title="No subscribers yet" description="Newsletter sign-ups from the footer and info pages appear here." />
            ) : (
              <div className="surface overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
                  <p className="font-semibold">{subs.length} subscriber{subs.length === 1 ? "" : "s"}</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={copyEmails} className="btn-outline h-10 px-4"><Copy className="h-4 w-4" /> Copy emails</button>
                    <button type="button" onClick={exportCsv} className="btn-outline h-10 px-4"><Download className="h-4 w-4" /> Export CSV</button>
                  </div>
                </div>
                <table className="w-full text-left text-sm">
                  <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Email</th>
                      <th className="hidden px-5 py-3 font-semibold sm:table-cell">Source</th>
                      <th className="px-5 py-3 font-semibold">Subscribed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {subs.map((s) => (
                      <tr key={s.id}>
                        <td className="truncate px-5 py-3.5">{s.email}</td>
                        <td className="hidden px-5 py-3.5 text-muted-foreground sm:table-cell">{s.source}</td>
                        <td className="px-5 py-3.5 text-muted-foreground">{format(new Date(s.created_at), "MMM d, yyyy")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </main>

      <AlertDialog open={Boolean(confirming)} onOpenChange={(open) => !open && setConfirming(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirming?.action === "approve" ? `Publish ${confirming?.name}?` : `Decline ${confirming?.name}?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirming?.action === "approve"
                ? "This creates a public listing straight away. It will appear in search, on the map and in its category."
                : "The applicant will see this application as declined. This can't be undone from here."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={cn("rounded-xl", confirming?.action === "reject" && "bg-destructive text-destructive-foreground hover:bg-destructive/90")}
              onClick={() => confirming && review.mutate({ id: confirming.id, action: confirming.action })}
            >
              {confirming?.action === "approve" ? "Publish listing" : "Decline application"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Footer />
    </div>
  );
};

export default Admin;
