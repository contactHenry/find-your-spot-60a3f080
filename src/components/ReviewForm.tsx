import { useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

interface ReviewFormProps {
  listingId: string;
}

const ReviewForm = ({ listingId }: ReviewFormProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="rounded-2xl border border-border/60 bg-secondary/40 p-6 text-center space-y-3">
        <p className="text-muted-foreground text-sm">Sign in to leave a review</p>
        <Link to={`/auth?mode=signin&redirect=${encodeURIComponent(`/listing/${listingId}`)}`}><Button size="sm" className="rounded-full px-6">Sign In</Button></Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { toast({ title: "Please select a rating", variant: "destructive" }); return; }
    if (comment.trim().length < 3) { toast({ title: "Please write a comment", variant: "destructive" }); return; }
    setSubmitting(true);

    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", user.id)
      .single();

    const { error } = await supabase.from("reviews").insert({
      listing_id: listingId,
      user_id: profile?.id ?? null,
      rating,
      comment: comment.trim(),
    });

    setSubmitting(false);
    if (error) {
      console.error("Review insert error:", error);
      toast({ title: "Couldn't submit review", description: "Please try again later.", variant: "destructive" });
    } else {
      toast({ title: "Review submitted!", description: "Thanks for your feedback." });
      setRating(0);
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["reviews", listingId] });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border/60 bg-secondary/40 p-6 space-y-4">
      <h3 className="font-semibold text-sm">Write a Review</h3>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setRating(s)}
            onMouseEnter={() => setHovered(s)}
            onMouseLeave={() => setHovered(0)}
            className="transition-transform duration-200 hover:scale-125"
          >
            <Star
              className={`h-6 w-6 transition-colors ${
                s <= (hovered || rating) ? "fill-star text-star" : "text-border"
              }`}
            />
          </button>
        ))}
      </div>
      <Textarea
        placeholder="Share your experience…"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={500}
        rows={3}
        className="rounded-xl resize-none"
      />
      <Button type="submit" disabled={submitting} size="sm" className="rounded-full px-6">
        {submitting ? "Submitting…" : "Submit Review"}
      </Button>
    </form>
  );
};

export default ReviewForm;
