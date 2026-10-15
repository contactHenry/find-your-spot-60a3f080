import { useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { PASSWORD_RULES, passwordScore } from "@/lib/validation";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  placeholder?: string;
  error?: string | null;
  /** Show the strength meter and rule checklist (for new passwords). */
  showStrength?: boolean;
  trailingLabel?: React.ReactNode;
}

const STRENGTH = ["", "Weak", "Fair", "Good", "Strong"];

const PasswordField = ({ id, label, value, onChange, autoComplete, placeholder, error, showStrength, trailingLabel }: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);
  const score = passwordScore(value);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
        {trailingLabel}
      </div>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={cn("field pr-12", error && "border-destructive focus:border-destructive focus:ring-destructive/10")}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={[error ? `${id}-error` : null, showStrength ? `${id}-rules` : null].filter(Boolean).join(" ") || undefined}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      {showStrength && value && (
        <div id={`${id}-rules`} className="mt-3 space-y-3">
          <div className="flex items-center gap-3">
            <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <span
                  key={n}
                  className={cn(
                    "h-1.5 rounded-full transition-colors",
                    n <= score ? (score <= 1 ? "bg-destructive" : score === 2 ? "bg-accent" : "bg-offer") : "bg-secondary",
                  )}
                />
              ))}
            </div>
            <span className="w-14 text-right text-xs font-medium text-muted-foreground">{STRENGTH[score]}</span>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
            {PASSWORD_RULES.map((rule) => {
              const ok = rule.test(value);
              return (
                <li key={rule.id} className={cn("flex items-center gap-1.5", ok ? "text-foreground" : "text-muted-foreground")}>
                  <Check className={cn("h-3.5 w-3.5", ok ? "text-offer" : "text-border")} strokeWidth={3} />
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PasswordField;
