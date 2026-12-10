"use client";
/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import type { ViewerMaterial } from "./product-viewer";

const Viewer = dynamic(() => import("./product-viewer").then((m) => m.ProductViewer), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center bg-stone-soft sm:h-[420px]">
      <p className="text-xs uppercase tracking-[0.18em] text-graphite/70" aria-live="polite">Loading 3D viewer…</p>
    </div>
  ),
});

type Props = {
  productName: string;
  productType: string | null;
  materials: ViewerMaterial[];
  posterUrl: string | null;
  glbUrl: string | null;
  dimensions: string | null;
  description: string;
};

export function LazyProductViewer(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {active ? (
        <Viewer {...props} />
      ) : (
        <div className="relative overflow-hidden border border-ink/10 bg-stone-soft">
          {props.posterUrl ? (
            <img src={props.posterUrl} alt={`${props.productName} — static poster before the 3D viewer loads`} width={1000} height={750} className="h-[320px] w-full object-cover sm:h-[420px]" />
          ) : (
            <div className="flex h-[320px] items-center justify-center text-xs uppercase tracking-[0.18em] text-graphite/60 sm:h-[420px]">
              3D preview
            </div>
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink/45 p-6 text-center text-ivory">
            <p className="font-display text-2xl">View this piece in 3D</p>
            <p className="max-w-md text-xs text-ivory/80">
              Rotate, zoom and switch finishes. Loaded only when you ask for it, so the page stays fast.
            </p>
            <Button variant="brass" size="sm" onClick={() => setActive(true)} disabled={!visible}>
              Open 3D view
            </Button>
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-ivory/60">
              AR view awaiting configuration — no AR-ready model uploaded
            </p>
          </div>
        </div>
      )}
      <details className="mt-3 border border-ink/10 bg-paper p-3 text-sm">
        <summary className="flex items-center justify-between">
          Text description of the 3D view <span aria-hidden className="acc-icon">+</span>
        </summary>
        <p className="mt-2 text-graphite">{props.description}</p>
        {props.dimensions ? <p className="mt-1 text-graphite">Dimensions: {props.dimensions}.</p> : null}
      </details>
    </div>
  );
}
