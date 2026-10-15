import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Star } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ReviewFormProps {
  listingId: string;
}

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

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
      <div className="surface flex flex-col items-start gap-5 p-7 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-lg font-semibold">Been here?</p>
          <p className="mt-1 text-muted-foreground">Sign in to share your experience with the community.</p>
        </div>
        <Link to={`/auth?mode=signin&redirect=${encodeURIComponent(`/listing/${listingId}`)}`} className="btn-primary shrink-0">
          Sign in to review
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { toast({ title: "Please select a rating", variant: "destructive" }); return; }
    if (comment.trim().length < 3) { toast({ title: "Please write a short comment", variant: "destructive" }); return; }
    setSubmitting(true);

    const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).maybeSingle();
    if (!profile) {
      setSubmitting(false);
      toast({ title: "Your profile isn't ready yet", description: "Please sign out and back in, then try again.", variant: "destructive" });
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      listing_id: listingId,
      user_id: profile.id,
      rating,
      comment: comment.trim(),
    });

    setSubmitting(false);
    if (error) {
      console.error("Review insert error:", error);
      toast({ title: "Couldn't submit review", description: "Please try again later.", variant: "destructive" });
    } else {
      toast({ title: "Review submitted", description: "Thanks for your feedback." });
      setRating(0);
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["reviews", listingId] });
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    }
  };

  const shown = hovered || rating;

  return (
    <form onSubmit={handleSubmit} className="surface space-y-6 p-7">
      <div>
        <h3 className="font-display text-lg font-semibold">Write a review</h3>
        <p className="mt-1 text-sm text-muted-foreground">How was your experience?</p>
      </div>
      <fieldset>
        <legend className="sr-only">Rating</legend>
        <div className="flex items-center gap-4">
          <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setRating(s)}
                onMouseEnter={() => setHovered(s)}
                aria-label={`${s} star${s > 1 ? "s" : ""}`}
                aria-pressed={rating === s}
                className="rounded-lg p-1 transition-transform hover:scale-110"
              >
                <Star className={cn("h-7 w-7 transition-colors", s <= shown ? "fill-star text-star" : "text-border")} />
              </button>
            ))}
          </div>
          <span className="text-sm font-medium text-muted-foreground" aria-live="polite">{RATING_WORDS[shown]}</span>
        </div>
      </fieldset>
      <div>
        <label htmlFor="review-comment" className="field-label">Your review</label>
        <textarea
          id="review-comment"
          placeholder="What stood out? What should others know?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={4}
          className="field h-auto resize-none py-3 leading-relaxed"
        />
        <p className="mt-2 text-right text-xs text-muted-foreground">{comment.length}/1000</p>
      </div>
      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? "Submitting…" : "Post review"}
      </button>
    </form>
  );
};

export default ReviewForm;
