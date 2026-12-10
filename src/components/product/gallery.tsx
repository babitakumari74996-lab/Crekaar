"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn } from "@/lib/utils";

type GalleryImage = { id?: number; url: string; alt: string };

export function ProductGallery({ images, name, modelAvailable }: { images: GalleryImage[]; name: string; modelAvailable: boolean }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(1);
  const close = useCallback(() => setLightbox(false), []);
  const ref = useFocusTrap<HTMLDivElement>(lightbox, close);
  const touchStart = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => {
      setActive((current) => (images.length ? (current + delta + images.length) % images.length : 0));
      setZoom(1);
    },
    [images.length],
  );

  useEffect(() => {
    if (!lightbox) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "+" || event.key === "=") setZoom((z) => Math.min(3, z + 0.25));
      if (event.key === "-") setZoom((z) => Math.max(1, z - 0.25));
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox, go]);

  if (!images.length) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center bg-stone-soft text-xs uppercase tracking-[0.2em] text-graphite/60">
        Photography awaiting upload
      </div>
    );
  }

  return (
    <div>
      <div className="relative">
        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="group block aspect-[4/5] w-full overflow-hidden bg-stone-soft"
          aria-label={`Open ${name} image ${active + 1} of ${images.length} in full screen`}
        >
          <img
            src={images[active].url}
            alt={images[active].alt || name}
            width={1000}
            height={1250}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            onError={(e) => {
              e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect fill='%23E5E5E5' width='400' height='500'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='system-ui' font-size='14'%3EImage unavailable%3C/text%3E%3C/svg%3E";
            }}
          />
          <span className="absolute bottom-3 right-3 border border-ink/15 bg-paper/90 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] backdrop-blur">
            Zoom
          </span>
        </button>
      </div>

      {images.length > 1 ? (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label="Product images">
          {images.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn("h-20 w-16 shrink-0 border transition", i === active ? "border-ink" : "border-transparent hover:border-ink/30")}
            >
              <img 
                src={img.url} 
                alt={img.alt || `${name} thumbnail ${i + 1}`}
                width={80} 
                height={100} 
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 100'%3E%3Crect fill='%23E5E5E5' width='80' height='100'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='system-ui' font-size='10'%3ENo img%3C/text%3E%3C/svg%3E";
                }}
              />
            </button>
          ))}
        </div>
      ) : null}

      {modelAvailable ? (
        <p className="mt-4 text-xs text-graphite/70">
          A 3D view is available in the product information tabs below. Every 3D detail is also described in the specification text.
        </p>
      ) : null}

      {lightbox ? (
        <div className="fixed inset-0 z-[95] flex flex-col bg-ink/95" role="dialog" aria-modal="true" aria-label={`${name} image viewer`}>
          <div className="flex items-center justify-between px-4 py-3 text-ivory">
            <p className="text-xs uppercase tracking-[0.16em]">
              {active + 1} / {images.length} · {name}
            </p>
            <button type="button" onClick={close} className="flex h-11 w-11 items-center justify-center border border-ivory/30 text-lg" aria-label="Close image viewer">
              ×
            </button>
          </div>
          <div
            ref={ref}
            className="flex flex-1 items-center justify-center overflow-hidden px-3 pb-6"
            onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchStart.current === null) return;
              const delta = e.changedTouches[0].clientX - touchStart.current;
              if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1);
              touchStart.current = null;
            }}
          >
            <img
              src={images[active].url}
              alt={images[active].alt || name}
              width={1400}
              height={1750}
              style={{ transform: `scale(${zoom})` }}
              className="max-h-full max-w-full object-contain transition-transform duration-200"
              onError={(e) => {
                e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect fill='%23E5E5E5' width='400' height='500'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='system-ui' font-size='14'%3EImage unavailable%3C/text%3E%3C/svg%3E";
              }}
            />
          </div>
          <div className="flex items-center justify-center gap-2 pb-5 text-ivory">
            <button type="button" onClick={() => go(-1)} className="flex h-11 w-11 items-center justify-center border border-ivory/30" aria-label="Previous image">←</button>
            <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.25))} className="flex h-11 w-11 items-center justify-center border border-ivory/30" aria-label="Zoom out">−</button>
            <span className="w-14 text-center text-xs tabular-nums">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} className="flex h-11 w-11 items-center justify-center border border-ivory/30" aria-label="Zoom in">+</button>
            <button type="button" onClick={() => go(1)} className="flex h-11 w-11 items-center justify-center border border-ivory/30" aria-label="Next image">→</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
