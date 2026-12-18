import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ScrollToTop from "./components/ScrollToTop";
import AuthEffects from "./components/AuthEffects";
import RequireAuth from "./components/RequireAuth";
import Index from "./pages/Index.tsx";

// Everything but the home page loads on demand to keep the first visit fast.
const ListingDetail = lazy(() => import("./pages/ListingDetail.tsx"));
const Auth = lazy(() => import("./pages/Auth.tsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.tsx"));
const Account = lazy(() => import("./pages/Account.tsx"));
const Favorites = lazy(() => import("./pages/Favorites.tsx"));
const Search = lazy(() => import("./pages/Search.tsx"));
const ListYourProperty = lazy(() => import("./pages/ListYourProperty.tsx"));
const Admin = lazy(() => import("./pages/Admin.tsx"));
const Info = lazy(() => import("./pages/Info.tsx"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent.tsx"));
const AssistantCallback = lazy(() => import("./pages/AssistantCallback.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
});

const PageFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-background" role="status" aria-label="Loading">
    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <AuthEffects />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/auth/reset" element={<ResetPassword />} />
              <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/search" element={<Search />} />
              <Route path="/list-your-property" element={<ListYourProperty />} />
              <Route path="/admin" element={<RequireAuth admin><Admin /></RequireAuth>} />
              <Route path="/info/:slug" element={<Info />} />
              <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
              <Route path="/assistant/callback" element={<AssistantCallback />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
