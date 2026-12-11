"use client";

import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
  className?: string;
};

export function WorkspaceCoverImageField({ file, onChange, className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className={cn("space-y-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground">Cover image</span>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-dashed border-border bg-page-secondary/50",
          preview ? "aspect-[2/1]" : "flex min-h-[120px] flex-col items-center justify-center gap-2 p-6",
        )}
      >
        {preview ? (
          <>
            <Image src={preview} alt="" fill className="object-cover" unoptimized />
            <button
              type="button"
              className="absolute right-2 top-2 rounded-lg bg-card/90 p-1.5 shadow-sm"
              onClick={() => onChange(null)}
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <ImagePlus className="h-8 w-8 text-primary/60" />
            <p className="text-center text-xs text-muted-foreground">
              JPG or PNG · shown on the reservations page
            </p>
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
              onClick={() => inputRef.current?.click()}
            >
              Upload image
            </button>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const next = e.target.files?.[0] ?? null;
            if (next?.type === "image/svg+xml") return;
            onChange(next);
            e.target.value = "";
          }}
        />
      </div>
      {preview ? (
        <button
          type="button"
          className="text-xs text-primary hover:underline"
          onClick={() => inputRef.current?.click()}
        >
          Replace image
        </button>
      ) : null}
    </div>
  );
}