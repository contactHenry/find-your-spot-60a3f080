import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, Sparkles, Volume2, VolumeX } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import heroBg1 from "@/assets/hero-bg.jpg";
import restaurant from "@/assets/videos/restaurant.mp4.asset.json";
import apartment from "@/assets/videos/apartment.mp4.asset.json";
import spa from "@/assets/videos/spa.mp4.asset.json";
import restaurantWebm from "@/assets/videos/restaurant.webm.asset.json";
import apartmentWebm from "@/assets/videos/apartment.webm.asset.json";
import spaWebm from "@/assets/videos/spa.webm.asset.json";

const HERO_SCENES = [restaurant, apartment, spa];
const HERO_WEBM = [restaurantWebm, apartmentWebm, spaWebm];
const POPULAR = ["Sushi", "Yoga", "Espresso", "Massage", "Plumbing"];

interface HeroSectionProps {
  listingCount?: number;
  categoryCount?: number;
}

const HeroSection = ({ listingCount, categoryCount }: HeroSectionProps) => {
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

  const controlClass =
    "flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20";

  return (
    <section className="relative isolate overflow-hidden rounded-b-[2rem] bg-primary text-primary-foreground md:rounded-b-[3rem]">
      {/* Cinematic loops under a deep navy wash keep the brand colour dominant. */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <img src={heroBg1} alt="" className="absolute inset-0 h-full w-full object-cover" />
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
            onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
          >
            <source src={HERO_WEBM[i]?.url} type="video/webm" />
            <source src={scene.url} type="video/mp4" />
          </video>
        ))}
        <div className="absolute inset-0 bg-primary/80" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/60 via-transparent to-primary" />
      </div>

      <div className="page-container relative pb-20 pt-36 md:pb-28 md:pt-48">
        <div className="mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur opacity-0 animate-fade-in">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            Discover. Connect. List.
          </p>
          <h1 className="mt-7 font-display text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl md:text-7xl lg:text-[5.25rem] opacity-0 animate-fade-in" style={{ animationDelay: "0.05s" }}>
            Find your next <span className="text-accent">experience</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Search top-rated services, places, and local businesses — hand-picked and reviewed by the community.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-4xl opacity-0 animate-fade-in" style={{ animationDelay: "0.15s" }}>
          <SearchBar />
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="mr-1 text-white/60">Popular:</span>
            {POPULAR.map((term) => (
              <Link
                key={term}
                to={`/search?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-white/85 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>

        {listingCount ? (
          <dl className="mx-auto mt-14 grid max-w-lg grid-cols-2 divide-x divide-white/10 text-center opacity-0 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-white/60">Hand-picked places</dt>
              <dd className="order-first font-display text-3xl font-semibold">{listingCount}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-white/60">Categories</dt>
              <dd className="order-first font-display text-3xl font-semibold">{categoryCount}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="absolute bottom-6 right-5 flex gap-2 md:bottom-8 md:right-8">
        <button type="button" className={controlClass} onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play background video" : "Pause background video"} title={paused ? "Play background video" : "Pause background video"}>
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
        <button type="button" className={controlClass} onClick={toggleSound} aria-label={soundEnabled ? "Mute background sound" : "Enable background sound"} aria-pressed={soundEnabled} title={soundEnabled ? "Mute background sound" : "Enable background sound"}>
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
