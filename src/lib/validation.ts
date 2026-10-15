export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: string) => value.length <= 254 && EMAIL_RE.test(value);

/** Postgres unique-violation code; used to treat duplicate sign-ups as success. */
export const UNIQUE_VIOLATION = "23505";

export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "letter", label: "A letter", test: (p: string) => /[a-z]/i.test(p) },
  { id: "number", label: "A number", test: (p: string) => /\d/.test(p) },
] as const;

export const isStrongPassword = (p: string) => PASSWORD_RULES.every((r) => r.test(p));

/** 0–4 strength score for the meter; rules must pass before a password is accepted. */
export const passwordScore = (p: string) => {
  if (!p) return 0;
  let score = PASSWORD_RULES.filter((r) => r.test(p)).length;
  if (p.length >= 12 && /[^a-z0-9]/i.test(p)) score += 1;
  return Math.min(score, 4);
};

/** Turns Supabase auth errors into plain-language messages. */
export const authErrorMessage = (err: unknown, context: "signin" | "signup" | "reset" | "update") => {
  const raw = (err instanceof Error ? err.message : typeof err === "object" && err && "message" in err ? String((err as { message: unknown }).message) : String(err)).toLowerCase();
  if (raw.includes("invalid login credentials")) return "That email and password don't match. Check them and try again.";
  if (raw.includes("email not confirmed")) return "Please confirm your email first — we can send the link again.";
  if (raw.includes("already registered") || raw.includes("already exists")) return "An account with this email already exists. Try signing in instead.";
  if (raw.includes("rate limit") || raw.includes("too many") || raw.includes("security purposes")) return "Too many attempts. Please wait a minute and try again.";
  if (raw.includes("same password") || raw.includes("different from the old")) return "Choose a password you haven't used before.";
  if (raw.includes("weak") || raw.includes("password should")) return "That password is too weak. Use at least 8 characters with letters and numbers.";
  if (raw.includes("network") || raw.includes("fetch")) return "We couldn't reach the server. Check your connection and try again.";
  return context === "signup"
    ? "We couldn't create your account. Please try again."
    : context === "signin"
      ? "We couldn't sign you in. Please try again."
      : "Something went wrong. Please try again.";
};
