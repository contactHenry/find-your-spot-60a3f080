import { useEffect, useRef, useState } from "react";
import { Search, MapPin, Volume2, VolumeX, Pause, Play } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  locationFilter: string;
  onLocationChange: (location: string) => void;
}

const HeroSection = ({ searchQuery, onSearchChange, locationFilter, onLocationChange }: HeroSectionProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    if (!muted) v.play().catch(() => setPlaying(false));
  }, [muted]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <section className="relative text-primary-foreground pt-40 pb-20 z-50 overflow-hidden">
      {/* HeyGen demo video background */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        src="/video/listoria-demo.mp4"
        poster="/video/listoria-demo.jpg"
        autoPlay
        muted
        loop
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label="Listoria platform demo"
      />
      {/* Dark overlay for legibility */}
      <div className="absolute inset-0 bg-black/55" aria-hidden="true" />

      {/* Video controls */}
      <div className="absolute top-32 right-6 z-30 flex items-center gap-2">
        <button
          onClick={togglePlay}
          className="h-10 w-10 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-sm border border-white/20 transition"
          aria-label={playing ? "Pause demo video" : "Play demo video"}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          onClick={() => setMuted((m) => !m)}
          className="h-10 px-4 flex items-center gap-2 rounded-full bg-black/50 hover:bg-black/70 text-white text-xs font-medium backdrop-blur-sm border border-white/20 transition"
          aria-label={muted ? "Unmute demo video" : "Mute demo video"}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span>{muted ? "Tap to hear" : "Mute"}</span>
        </button>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <span className="inline-block mb-4 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs uppercase tracking-widest text-white/90 opacity-0 animate-fade-in">
          Meet Listoria
        </span>
        <h1 className="text-4xl sm:text-5xl md:text-[3.25rem] font-extrabold mb-4 leading-tight opacity-0 animate-fade-in">
          Find your next experience
        </h1>
        <p className="text-primary-foreground/80 text-base md:text-lg max-w-xl opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Watch a quick tour, then search top-rated places, services and local businesses.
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
