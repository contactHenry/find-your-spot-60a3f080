import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { isEmail } from "@/lib/validation";

const CONTACT_TOPICS = [
  { id: "general", label: "General question" },
  { id: "listing", label: "A listing or my business" },
  { id: "privacy", label: "Privacy or data request" },
  { id: "press", label: "Press" },
  { id: "careers", label: "Careers" },
  { id: "partnerships", label: "Partnerships" },
] as const;

type Topic = (typeof CONTACT_TOPICS)[number]["id"];

const ContactForm = ({ defaultTopic = "general" }: { defaultTopic?: Topic }) => {
  const { user } = useAuth();
  const [name, setName] = useState((user?.user_metadata?.name as string | undefined) ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [topic, setTopic] = useState<Topic>(defaultTopic);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please tell us your name.");
    if (!isEmail(email.trim())) return setError("Enter a valid email so we can reply.");
    if (message.trim().length < 10) return setError("Your message needs at least 10 characters.");
    setError(null);
    setState("sending");
    const { error: insertError } = await supabase.from("contact_messages").insert({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      topic,
      message: message.trim(),
      user_id: user?.id ?? null,
    });
    if (insertError) {
      console.error("Contact message failed:", insertError);
      setState("idle");
      setError("We couldn't send your message right now. Please try again.");
      return;
    }
    setState("sent");
  };

  if (state === "sent") {
    return (
      <div role="status" className="surface flex flex-col items-start gap-4 p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-offer/20">
          <Check className="h-6 w-6" strokeWidth={2.5} />
        </span>
        <h3 className="font-display text-2xl font-semibold">Message sent</h3>
        <p className="text-muted-foreground">Thanks, {name.split(" ")[0]}. We'll reply to {email} as soon as we can.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="surface grid gap-6 p-7 sm:grid-cols-2 md:p-9">
      <div>
        <label htmlFor="contact-name" className="field-label">Name</label>
        <input id="contact-name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
      </div>
      <div>
        <label htmlFor="contact-email" className="field-label">Email</label>
        <input id="contact-email" type="email" className="field" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-topic" className="field-label">Topic</label>
        <select id="contact-topic" className="field" value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
          {CONTACT_TOPICS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className="field-label">Message</label>
        <textarea id="contact-message" rows={5} className="field h-auto resize-none py-3 leading-relaxed" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} placeholder="How can we help?" />
      </div>
      {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className="btn-primary">
          {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
