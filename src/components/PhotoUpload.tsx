import { useEffect, useRef, useState } from "react";
import { ImagePlus, RefreshCw, X } from "lucide-react";
import { cn } from "@/lib/utils";

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

interface PhotoUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string | null;
  onError: (message: string | null) => void;
}

const PhotoUpload = ({ file, onChange, error, onError }: PhotoUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = (f: File | undefined) => {
    if (!f) return;
    if (!PHOTO_TYPES.includes(f.type)) return onError("Use a JPG, PNG or WebP image.");
    if (f.size > PHOTO_MAX_BYTES) return onError("That photo is over 5 MB. Try a smaller version.");
    onError(null);
    onChange(f);
  };

  return (
    <div>
      <input
        ref={inputRef}
        id="photo"
        type="file"
        accept={PHOTO_TYPES.join(",")}
        className="sr-only"
        onChange={(e) => { accept(e.target.files?.[0]); e.target.value = ""; }}
        aria-describedby="photo-hint"
      />
      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-border">
          <img src={preview} alt="Selected listing photo" className="aspect-[16/9] w-full object-cover" />
          <div className="absolute right-3 top-3 flex gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/95 px-3 text-sm font-semibold shadow-soft hover:bg-white">
              <RefreshCw className="h-3.5 w-3.5" /> Replace
            </button>
            <button type="button" onClick={() => onChange(null)} aria-label="Remove photo" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow-soft hover:bg-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor="photo"
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files?.[0]); }}
          className={cn(
            "flex aspect-[16/9] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 text-center transition-colors",
            dragging ? "border-primary bg-primary/5" : error ? "border-destructive/50 bg-destructive/5" : "border-border bg-secondary/40 hover:border-foreground/30",
          )}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-card shadow-soft">
            <ImagePlus className="h-5 w-5 text-link" />
          </span>
          <span className="font-semibold">Drop a photo here, or <span className="text-link underline underline-offset-2">browse</span></span>
          <span id="photo-hint" className="text-sm text-muted-foreground">Landscape works best · JPG, PNG or WebP · up to 5 MB</span>
        </label>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
};

export default PhotoUpload;
