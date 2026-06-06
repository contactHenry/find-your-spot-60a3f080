import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import StaysSearchPage from "./pages/StaysSearchPage";
import HotelDetail from "./pages/HotelDetail";
import FlightsSearchPage from "./pages/FlightsSearchPage";
import FlightDetail from "./pages/FlightDetail";
import RestaurantsSearchPage from "./pages/RestaurantsSearchPage";
import RestaurantDetail from "./pages/RestaurantDetail";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";
import MyBookings from "./pages/MyBookings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/stays/search" element={<StaysSearchPage />} />
            <Route path="/stays/:id" element={<HotelDetail />} />
            <Route path="/flights/search" element={<FlightsSearchPage />} />
            <Route path="/flights/:id" element={<FlightDetail />} />
            <Route path="/restaurants/search" element={<RestaurantsSearchPage />} />
            <Route path="/restaurants/:id" element={<RestaurantDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation/:id" element={<Confirmation />} />
            <Route path="/bookings" element={<MyBookings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
