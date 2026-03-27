import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface ContactDialogProps {
  listingTitle: string;
}

const ContactDialog = ({ listingTitle }: ContactDialogProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    setSending(false);
    setOpen(false);
    setMessage("");
    toast({ title: "Inquiry sent!", description: `Your message about "${listingTitle}" has been sent.` });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full gap-2 rounded-xl" size="lg">
          <Mail className="h-4 w-4" />
          Get in Touch
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg">Contact about {listingTitle}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="contact-name" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</Label>
            <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" className="h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-email" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Email</Label>
            <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className="h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-msg" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Message</Label>
            <Textarea id="contact-msg" value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="I'd like to learn more about…" rows={3} maxLength={500} className="rounded-xl resize-none" />
          </div>
          <Button type="submit" className="w-full gap-2 rounded-xl h-11" disabled={sending}>
            <Send className="h-4 w-4" />
            {sending ? "Sending…" : "Send Inquiry"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ContactDialog;
