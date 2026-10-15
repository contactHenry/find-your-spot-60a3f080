import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const HeroSection = () => {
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
    <section className="relative z-40 bg-primary text-primary-foreground pt-[170px] pb-32 md:pt-[364px] md:pb-[124px]">
      {/* Cinematic loops sit under a heavy navy wash so the Figma's solid navy hero reads first. */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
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
        <div className="absolute inset-0 bg-primary/[0.88]" />
      </div>

      <div className="absolute right-4 top-20 z-20 flex gap-2 md:right-6 md:top-[150px]">
        <Button variant="secondary" size="icon" className="h-9 w-9 rounded-full bg-white/15 text-white hover:bg-white/25" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play background video" : "Pause background video"} title={paused ? "Play background video" : "Pause background video"}>
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </Button>
        <Button variant="secondary" size="icon" className="h-9 w-9 rounded-full bg-white/15 text-white hover:bg-white/25" onClick={toggleSound} aria-label={soundEnabled ? "Mute background sound" : "Enable background sound"} aria-pressed={soundEnabled} title={soundEnabled ? "Mute background sound" : "Enable background sound"}>
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </Button>
      </div>

      <div className="container relative z-10 mx-auto px-4">
        <h1 className="max-w-[779px] font-display text-[32px] font-bold leading-tight sm:text-5xl opacity-0 animate-fade-in">
          Find your next experience
        </h1>
        <p className="mt-4 max-w-[779px] text-lg md:mt-7 md:text-2xl opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Search top-rated services, places, and local businesses
        </p>
      </div>

      {/* Search bar straddling the hero/body edge */}
      <div className="absolute inset-x-0 bottom-0 z-30 translate-y-1/2">
        <div className="container mx-auto px-4 opacity-0 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <SearchBar />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
