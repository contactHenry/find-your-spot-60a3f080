export const generateReference = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "LST-";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
};

export const formatPrice = (n: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

export const formatDate = (iso: string | Date) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export const formatTime = (iso: string | Date) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

export const nightsBetween = (a: string, b: string) => {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
};

export const AIRPORTS = [
  { code: "JFK", city: "New York" },
  { code: "LHR", city: "London" },
  { code: "CDG", city: "Paris" },
  { code: "NRT", city: "Tokyo" },
  { code: "LAX", city: "Los Angeles" },
  { code: "DXB", city: "Dubai" },
  { code: "SIN", city: "Singapore" },
  { code: "BCN", city: "Barcelona" },
  { code: "FCO", city: "Rome" },
  { code: "SYD", city: "Sydney" },
];

export const CITIES = [
  "New York", "London", "Paris", "Tokyo", "Los Angeles",
  "Dubai", "Singapore", "Barcelona", "Rome", "Sydney",
];
