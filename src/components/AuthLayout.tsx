import type { ReactNode } from "react";
import { Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import authImage from "@/assets/hero-bg-2.jpg";

const POINTS = ["Save places and compare them later", "Share honest reviews with the community", "Apply to list your own business"];

/** Two-column frame shared by sign-in, sign-up and password screens. */
const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-background">
    <Navbar />
    <main className="page-container flex flex-1 items-stretch py-10 md:py-14">
      <div className="grid w-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft lg:grid-cols-[1fr_1.05fr]">
        <div className="flex items-center justify-center px-6 py-14 sm:px-12 md:py-16">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
        <div className="relative hidden min-h-[660px] lg:block">
          <img src={authImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/50 to-primary/10" />
          <div className="absolute inset-x-0 bottom-0 p-12 text-primary-foreground">
            <p className="max-w-md font-display text-3xl font-semibold leading-tight">One account for every place worth going back to.</p>
            <ul className="mt-8 space-y-3.5 text-[15px] text-white/85">
              {POINTS.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
);

export default AuthLayout;
