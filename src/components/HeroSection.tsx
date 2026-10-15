import { useEffect, useRef, useState } from "react";
import { Search, MapPin, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import heroBg1 from "@/assets/hero-bg.jpg";
import restaurant from "@/assets/videos/restaurant.mp4.asset.json";
import apartment from "@/assets/videos/apartment.mp4.asset.json";
import spa from "@/assets/videos/spa.mp4.asset.json";
import restaurantWebm from "@/assets/videos/restaurant.webm.asset.json";
import apartmentWebm from "@/assets/videos/apartment.webm.asset.json";
import spaWebm from "@/assets/videos/spa.webm.asset.json";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  locationFilter: string;
  onLocationChange: (location: string) => void;
}

const HERO_SCENES = [restaurant, apartment, spa];
const HERO_WEBM = [restaurantWebm, apartmentWebm, spaWebm];

const HeroSection = ({ searchQuery, onSearchChange, locationFilter, onLocationChange }: HeroSectionProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(preference.matches);
      setPaused(preference.matches);
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveIndex((i) => (i + 1) % HERO_SCENES.length);
    }, 30000);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    videos.current.forEach((video, index) => {
      if (!video) return;
      video.muted = !soundEnabled || index !== activeIndex || paused;
      video.volume = 0.2;
      if (paused) video.pause();
      else void video.play().catch(() => { /* Poster remains if autoplay is blocked. */ });
    });
  }, [activeIndex, soundEnabled, paused]);

  const toggleSound = () => {
    const enabled = !soundEnabled;
    setSoundEnabled(enabled);
    const video = videos.current[activeIndex];
    if (video) {
      video.muted = !enabled;
      video.volume = 0.2;
      if (enabled) {
        setPaused(false);
        void video.play().catch(() => setSoundEnabled(false));
      }
    }
  };

  return (
    <section className="relative text-primary-foreground pt-40 pb-20 z-50">
      <img src={heroBg1} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
      {HERO_SCENES.map((scene, i) => (
        <video
          key={scene.asset_id}
          ref={(element) => { videos.current[i] = element; }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[2000ms] ease-in-out motion-reduce:transition-none ${i === activeIndex ? "opacity-100" : "opacity-0"}`}
          autoPlay={!reducedMotion}
          muted
          loop
          playsInline
          preload={i === 0 ? "auto" : "metadata"}
          aria-hidden="true"
          onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
        >
          <source src={HERO_WEBM[i]?.url} type="video/webm" />
          <source src={scene.url} type="video/mp4" />
        </video>
      ))}
      {/* Dark overlay #000000 @ 40% */}
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" />

      <div className="absolute right-4 top-6 z-20 flex gap-2">
        <Button variant="secondary" size="icon" className="rounded-[4px]" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play background video" : "Pause background video"} title={paused ? "Play background video" : "Pause background video"}>
          {paused ? <Play /> : <Pause />}
        </Button>
        <Button variant="secondary" size="icon" className="rounded-[4px]" onClick={toggleSound} aria-label={soundEnabled ? "Mute background sound" : "Enable background sound"} aria-pressed={soundEnabled} title={soundEnabled ? "Mute background sound" : "Enable background sound"}>
          {soundEnabled ? <Volume2 /> : <VolumeX />}
        </Button>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <h1 className="text-4xl sm:text-5xl md:text-[3.25rem] font-extrabold mb-4 leading-tight opacity-0 animate-fade-in">
          Find your next experience
        </h1>
        <p className="text-primary-foreground/80 text-base md:text-lg opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Search top-rated services, places, and local businesses
        </p>
      </div>

      {/* Search bar straddling the hero/body edge */}
      <div className="container mx-auto px-4 absolute left-0 right-0 bottom-0 z-30" style={{ transform: "translateY(50%)" }}>
        <div
          className="flex items-stretch bg-card rounded-lg overflow-hidden shadow-xl opacity-0 animate-fade-in border-[3px] border-accent"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="relative flex-[3]">
            <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="what are you looking for?"
              className="h-16 pl-14 pr-4 bg-card text-foreground border-0 border-r border-border rounded-none text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="relative flex-[1.2]">
            <MapPin className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Location"
              className="h-16 pl-14 pr-4 bg-card text-foreground border-0 rounded-none text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
              value={locationFilter}
              onChange={(e) => onLocationChange(e.target.value)}
            />
          </div>
          <Button className="h-16 px-10 bg-primary text-primary-foreground hover:bg-primary/90 rounded-none font-bold text-base min-w-[130px]">
            Search
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
