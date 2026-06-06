import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin } from "lucide-react";
import { coordsFor } from "@/lib/location-coords";

interface Listing {
  id: string;
  title: string;
  description: string;
  price_range: string;
  rating: number;
  location: string;
  image_url: string;
  categories: { name: string; icon: string } | null;
}

interface CategoryResultsProps {
  categoryName: string;
  listings: Listing[];
  isLoading: boolean;
  onClear: () => void;
}

// Custom pin styled with brand terracotta
const pinIcon = L.divIcon({
  className: "",
  html: `<div style="
    width:28px;height:28px;border-radius:50% 50% 50% 0;
    background:#C17A5F;transform:rotate(-45deg);
    border:2px solid #FAF9F6;box-shadow:0 2px 6px rgba(0,0,0,0.3);
    display:flex;align-items:center;justify-content:center;">
    <div style="width:8px;height:8px;border-radius:50%;background:#FAF9F6;transform:rotate(45deg);"></div>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -26],
});

const CategoryResults = ({ categoryName, listings, isLoading, onClear }: CategoryResultsProps) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const mapped = useMemo(() => {
    return listings
      .map((l) => {
        const c = coordsFor(l.location, l.id);
        return c ? { ...l, lat: c[0], lng: c[1] } : null;
      })
      .filter(Boolean) as (Listing & { lat: number; lng: number })[];
  }, [listings]);

  const center = useMemo<[number, number]>(() => {
    if (mapped.length === 0) return [39.5, -98.35]; // US center fallback
    const lat = mapped.reduce((s, m) => s + m.lat, 0) / mapped.length;
    const lng = mapped.reduce((s, m) => s + m.lng, 0) / mapped.length;
    return [lat, lng];
  }, [mapped]);

  // Auto-zoom based on spread
  const zoom = useMemo(() => {
    if (mapped.length <= 1) return 12;
    const lats = mapped.map((m) => m.lat);
    const lngs = mapped.map((m) => m.lng);
    const span = Math.max(
      Math.max(...lats) - Math.min(...lats),
      Math.max(...lngs) - Math.min(...lngs)
    );
    if (span < 0.05) return 13;
    if (span < 0.5) return 11;
    if (span < 5) return 6;
    return 4;
  }, [mapped]);

  return (
    <section id="category-results" className="scroll-mt-32 bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-end justify-between gap-6 mb-6">
          <div>
            <p className="text-sm text-primary mb-1">Category · Map view</p>
            <h2 className="text-2xl md:text-3xl font-extrabold">
              {categoryName}{" "}
              <span className="text-muted-foreground font-normal">
                · {mapped.length} {mapped.length === 1 ? "location" : "locations"}
              </span>
            </h2>
          </div>
          <button
            onClick={onClear}
            className="text-sm font-medium text-primary underline shrink-0"
          >
            Clear category
          </button>
        </div>

        {isLoading ? (
          <Skeleton className="w-full h-[520px] rounded-lg" />
        ) : mapped.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8">No mappable listings in this category.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Map */}
            <div className="lg:col-span-2 rounded-lg overflow-hidden border border-border" style={{ height: 520 }}>
              <MapContainer
                key={`${categoryName}-${mapped.length}`}
                center={center}
                zoom={zoom}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {mapped.map((l) => (
                  <Marker
                    key={l.id}
                    position={[l.lat, l.lng]}
                    icon={pinIcon}
                    eventHandlers={{ click: () => setActiveId(l.id) }}
                  >
                    <Popup>
                      <div className="w-48">
                        <img src={l.image_url} alt={l.title} className="w-full h-24 object-cover rounded mb-2" />
                        <div className="font-bold text-sm mb-0.5">{l.title}</div>
                        <div className="text-xs text-muted-foreground mb-1">{l.location}</div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-current" /> {Number(l.rating).toFixed(1)}
                          </span>
                          <span>{l.price_range}</span>
                        </div>
                        <Link to={`/listing/${l.id}`} className="block mt-2 text-xs font-medium text-primary underline">
                          View listing →
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            {/* Side list synced with map */}
            <div className="lg:col-span-1 max-h-[520px] overflow-y-auto pr-1 space-y-3">
              {mapped.map((l) => {
                const active = activeId === l.id;
                return (
                  <Link
                    key={l.id}
                    to={`/listing/${l.id}`}
                    onMouseEnter={() => setActiveId(l.id)}
                    className={`flex gap-3 p-2 rounded-lg border transition-colors ${
                      active ? "border-foreground bg-muted/50" : "border-border hover:bg-muted/30"
                    }`}
                  >
                    <img src={l.image_url} alt={l.title} className="w-20 h-20 object-cover rounded shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm truncate">{l.title}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                        <MapPin className="h-3 w-3" /> {l.location}
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-current" /> {Number(l.rating).toFixed(1)}
                        </span>
                        <span className="text-muted-foreground">{l.price_range}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoryResults;
