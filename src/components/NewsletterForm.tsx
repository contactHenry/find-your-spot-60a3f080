import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { isEmail, UNIQUE_VIOLATION } from "@/lib/validation";

interface NewsletterFormProps {
  source: string;
  tone?: "dark" | "light";
  className?: string;
}

const NewsletterForm = ({ source, tone = "dark", className }: NewsletterFormProps) => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const dark = tone === "dark";

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!isEmail(value)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(null);
    setState("sending");
    const { error: insertError } = await supabase.from("newsletter_subscribers").insert({ email: value, source });
    // A duplicate means they're already on the list — same outcome for the visitor.
    if (insertError && insertError.code !== UNIQUE_VIOLATION) {
      setState("idle");
      setError("We couldn't sign you up right now. Please try again.");
      return;
    }
    setState("done");
    setEmail("");
  };

  if (state === "done") {
    return (
      <p role="status" className={cn("flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-medium", dark ? "bg-white/10 text-white" : "bg-secondary text-foreground", className)}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-offer text-offer-foreground">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
        You're on the list. Look out for our next picks.
      </p>
    );
  }

  const inputId = `newsletter-${source}`;
  return (
    <form onSubmit={subscribe} noValidate className={className}>
      <label htmlFor={inputId} className="sr-only">Email address</label>
      <div className={cn("flex gap-2 rounded-full p-1.5", dark ? "bg-white/10 ring-1 ring-white/15 focus-within:ring-white/40" : "bg-card ring-1 ring-border focus-within:ring-primary/40")}>
        <input
          id={inputId}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(null); }}
          placeholder="your@email.com"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cn("h-11 min-w-0 flex-1 bg-transparent px-4 text-sm focus:outline-none", dark ? "text-white placeholder:text-white/50" : "text-foreground placeholder:text-muted-foreground")}
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground transition-all hover:brightness-95 disabled:opacity-70"
        >
          {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
          Subscribe
        </button>
      </div>
      {error && (
        <p id={`${inputId}-error`} role="alert" className={cn("mt-2 px-4 text-sm", dark ? "text-accent" : "text-destructive")}>
          {error}
        </p>
      )}
    </form>
  );
};

export default NewsletterForm;
