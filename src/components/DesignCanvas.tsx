"use client";
import { useEffect, useRef, useState } from "react";
import type { Design } from "@/lib/design";
import { type RenderKind, prepareDesign, renderDesign } from "@/lib/render";
import { subscribeNow } from "./useNow";

interface Props {
  design: Design;
  kind?: RenderKind;
  /** Height divided by width. */
  ratio?: number;
  /** Repaints every second while on screen. */
  live?: boolean;
  /** Most pixels across. Raise it for a canvas that fills a large screen. */
  maxWidth?: number;
  label: string;
  className?: string;
}

/** Paints a design at the exact pixel size it is shown at. Only works while it is on screen. */
export function DesignCanvas({ design, kind = "poster", ratio = 1.25, live = false, maxWidth = 1400, label, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let alive = true;
    let visible = false;
    let loaded = false;
    let assets: Awaited<ReturnType<typeof prepareDesign>> = { shots: [], scene: {} };
    let stop: (() => void) | undefined;

    const paint = () => {
      if (!alive || !visible || !loaded) return;
      const w = Math.round(Math.min(maxWidth, canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (!w) return;
      const h = Math.round(w * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const ctx = canvas.getContext("2d");
      if (!ctx) return setState("error");
      try {
        renderDesign(ctx, w, h, { kind, design, now: new Date(), ...assets });
        setState("ready");
      } catch (e) {
        console.error(e);
        setState("error");
      }
    };
    const load = async () => {
      assets = await prepareDesign(design, kind, canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      loaded = true;
      paint();
    };
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !started) { started = true; void load(); } else paint();
      stop?.();
      stop = visible && live ? subscribeNow(paint) : undefined;
    }, { rootMargin: "200px" });
    const ro = new ResizeObserver(paint);
    io.observe(canvas);
    ro.observe(canvas);
    return () => { alive = false; stop?.(); io.disconnect(); ro.disconnect(); };
  }, [design, kind, ratio, live, maxWidth]);

  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <canvas ref={ref} role="img" aria-label={label} className={`block w-full transition-opacity duration-500 ${state === "ready" ? "opacity-100" : "opacity-0"}`} style={{ aspectRatio: `1 / ${ratio}` }} />
      {state === "loading" && <span className="shimmer absolute inset-0" />}
      {state === "error" && <span className="absolute inset-0 grid place-items-center bg-sunken p-4 text-center text-sm text-muted">This preview could not be drawn. Reload the page to try again.</span>}
    </span>
  );
}
