"use client";
import { useEffect, useRef } from "react";
import { create } from "zustand";
import type { Design } from "@/lib/design";
import { EFFECTS, type EffectChoice, type Moment, SECONDS, createEffect, pickEffect } from "@/lib/effects";
import { getDayTime } from "@/lib/time";
import { subscribeNow } from "./useNow";

/** Asks the countdown on screen to show an effect right now. */
const useShow = create<{ n: number; choice: EffectChoice; play: (choice: EffectChoice) => void }>((set) => ({ n: 0, choice: "auto", play: (choice) => set((s) => ({ n: s.n + 1, choice })) }));

/** Animations over a live countdown: a short one when the minute changes, a big one for the hour. Lies on top of it and never catches a tap. */
export function Moments({ design, className = "" }: { design: Design; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { effect, themeId } = design;
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    let busy: Moment | null = null;
    let turn = Math.floor(Date.now() / 60_000);

    const stop = () => { cancelAnimationFrame(frame); busy = null; canvas.width = 0; };
    const start = (choice: EffectChoice, moment: Moment) => {
      const id = pickEffect(choice, themeId, moment, turn++);
      const ctx = canvas.getContext("2d");
      if (!id || !ctx || !canvas.clientWidth) return;
      cancelAnimationFrame(frame);
      busy = moment;
      // Soft, moving things do not need every pixel of a large screen
      const long = Math.max(canvas.clientWidth, canvas.clientHeight);
      const k = Math.min(1.5, window.devicePixelRatio || 1, 1600 / long);
      canvas.width = Math.round(canvas.clientWidth * k);
      canvas.height = Math.round(canvas.clientHeight * k);
      const paint = createEffect(id, canvas.width, canvas.height, moment, Date.now());
      const t0 = performance.now();
      const loop = (now: number) => {
        const t = Math.max(0, now - t0) / 1000;
        if (t >= SECONDS[moment]) return stop();
        paint(ctx, t);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    };

    let last = getDayTime(new Date());
    const off = subscribeNow(() => {
      const now = getDayTime(new Date()), was = last;
      last = now;
      if (now.mm === was.mm && now.hh === was.hh) return;
      if (effect === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const moment: Moment = now.day !== was.day ? "midnight" : now.hh !== was.hh ? "hour" : "minute";
      // The clock jumps twice around midnight; the big show goes on
      if (busy === "midnight" || (busy === "hour" && moment === "minute")) return;
      start(effect, moment);
    });
    // Asked for by hand, so it also plays for people who turned automatic motion off
    const asked = useShow.subscribe((s) => (s.choice === "off" ? stop() : start(s.choice, "minute")));
    return () => { off(); asked(); stop(); };
  }, [effect, themeId]);
  return <canvas ref={ref} aria-hidden width={0} height={0} className={`pointer-events-none absolute inset-0 size-full ${className}`} />;
}

const CHOICES: { id: EffectChoice; label: string }[] = [{ id: "auto", label: "Matches the theme" }, ...EFFECTS, { id: "off", label: "None" }];
/** Picks the effect and shows it at once. */
export function EffectPicker({ value, onChange, dark = false, className = "" }: { value: EffectChoice; onChange: (v: EffectChoice) => void; dark?: boolean; className?: string }) {
  const look = dark ? "border-white/25 text-white hover:bg-white/15 aria-pressed:bg-white aria-pressed:text-[#1d1322]" : "border-line bg-surface hover:bg-sunken aria-pressed:border-accent aria-pressed:bg-accent-soft";
  return (
    <div role="group" aria-label="Effect when the minute or hour changes" className={`flex gap-2 ${className}`}>
      {CHOICES.map((e) => (
        // The new choice reaches the canvas first, then it plays
        <button key={e.id} aria-pressed={value === e.id} onClick={() => { onChange(e.id); setTimeout(() => useShow.getState().play(e.id)); }} className={`min-h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap transition-colors ${look}`}>{e.label}</button>
      ))}
    </div>
  );
}
