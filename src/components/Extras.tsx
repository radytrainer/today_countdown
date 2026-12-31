"use client";
import { ImagePlus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { ThemeDef } from "@/designs/types";
import type { Design } from "@/lib/design";
import { type Logo, type LogoPlate, type LogoSpot, NAME_STYLES } from "@/lib/extras-types";
import { welcomeEnglish, welcomeKhmer } from "@/lib/extras";
import { readLogo } from "@/lib/export";
import { getDayTime } from "@/lib/time";
import { toast } from "@/store";
import { subscribeNow } from "./useNow";

const chip = "min-h-11 shrink-0 rounded-full border border-line bg-surface px-4 text-[15px] font-semibold whitespace-nowrap transition-colors hover:bg-sunken aria-pressed:border-accent aria-pressed:bg-accent-soft";

export function NameStylePicker({ value, onChange, className = "flex-wrap" }: { value: Design["nameStyle"]; onChange: (v: Design["nameStyle"]) => void; className?: string }) {
  return (
    <div role="group" aria-label="Name style" className={`flex gap-2 ${className}`}>
      {NAME_STYLES.map((s) => <button key={s.id} aria-pressed={value === s.id} onClick={() => onChange(s.id)} className={chip}>{s.label}</button>)}
    </div>
  );
}

const SPOTS: [LogoSpot, string][] = [["auto", "Best place for this theme"], ["top-left", "Top left"], ["top-center", "Top middle"], ["top-right", "Top right"], ["bottom-left", "Bottom left"], ["bottom-center", "Bottom middle"], ["bottom-right", "Bottom right"]];
const PLATES: [LogoPlate, string][] = [["auto", "Automatic"], ["none", "No box"], ["card", "Card"], ["circle", "Circle"]];

/** Adds a logo and says where it goes. It never leaves the device. */
export function LogoInput({ value, onChange, simple = false }: { value: Logo | null; onChange: (v: Logo | null) => void; /** Only add and remove. */ simple?: boolean }) {
  const [busy, setBusy] = useState(false);
  const take = async (file?: File) => {
    if (!file || busy) return;
    setBusy(true);
    try { onChange({ spot: "auto", plate: "auto", size: 1, ...value, ...(await readLogo(file)) }); } catch (e) { toast(e instanceof Error ? e.message : "The logo could not be read.", "error"); }
    setBusy(false);
  };
  const input = <input type="file" accept="image/*" aria-label="Logo file" className="sr-only" disabled={busy} onChange={(e) => { void take(e.target.files?.[0]).finally(() => { e.target.value = ""; }); }} />;
  if (!value) return (
    <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 py-2.5 font-semibold transition-colors focus-within:border-accent hover:bg-sunken" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void take(e.dataTransfer.files[0]); }}>
      <ImagePlus className="size-6 shrink-0 text-accent" aria-hidden />
      <span>{busy ? "Preparing…" : "Add a logo or picture"}<span className="block text-sm font-normal text-muted">A PNG with a clear background looks best</span></span>
      {input}
    </label>
  );
  const set = (p: Partial<Logo>) => onChange({ ...value, ...p });
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className={`grid h-16 w-24 shrink-0 place-items-center rounded-xl border border-line p-1.5 ${value.clear && value.tone > 0.68 ? "bg-[#15161c]" : "bg-white"}`}><img src={value.src} alt="Your logo" className="max-h-full max-w-full object-contain" /></span>
        <label className="flex min-h-11 cursor-pointer items-center px-2 text-[15px] font-semibold underline underline-offset-4 focus-within:text-accent">{busy ? "Preparing…" : "Change"}{input}</label>
        <button className="flex min-h-11 items-center gap-1.5 px-2 text-[15px] font-semibold" onClick={() => onChange(null)}><Trash2 className="size-4" aria-hidden />Remove logo</button>
      </div>
      {!simple && (
        <>
          <label className="block text-sm font-semibold">Place<select className="field mt-1" value={value.spot} onChange={(e) => set({ spot: e.target.value as LogoSpot })}>{SPOTS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select></label>
          <div role="group" aria-label="Logo background" className="flex flex-wrap gap-2">{PLATES.map(([id, l]) => <button key={id} aria-pressed={value.plate === id} onClick={() => set({ plate: id })} className={chip}>{l}</button>)}</div>
          <label className="block text-sm font-semibold">Logo size<input type="range" min={0.5} max={2} step={0.05} value={value.size} onChange={(e) => set({ size: +e.target.value })} /></label>
        </>
      )}
    </div>
  );
}

/** Fills the live screen for a moment when the new year begins. The countdown itself keeps a smaller welcome all January. */
export function Welcome() {
  const [year, setYear] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    let was = getDayTime(new Date()).newYear.arrived;
    const off = subscribeNow(() => {
      const t = getDayTime(new Date());
      if (t.newYear.arrived && !was) { setYear(t.year); timer.current = setTimeout(() => setYear(0), 14_000); }
      was = t.newYear.arrived;
    });
    return () => { off(); clearTimeout(timer.current); };
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" role="status">
      <AnimatePresence>
        {!!year && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.06 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute inset-0 grid place-content-center bg-[radial-gradient(closest-side,rgb(10_6_20/0.74),rgb(10_6_20/0.55)_60%,rgb(10_6_20/0.15))] px-[5vmin] text-center text-white">
            <p lang="km" className="text-[min(7.2vw,11vh)] leading-[1.9] text-[#ffd76a] [text-shadow:0_0_0.6em_rgb(255_180_60/0.55)]" style={{ fontFamily: "Moul" }}>{welcomeKhmer(year)}</p>
            <p className="font-display text-[min(10vw,17vh)] leading-none font-extrabold tracking-[-0.04em]">{welcomeEnglish(year)}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The theme's own pictures. Shows nothing for themes that have only one. */
export function ViewPicker({ theme, value, onChange, className = "" }: { theme: ThemeDef; value: string | null; onChange: (view: string) => void; className?: string }) {
  if (!theme.views) return null;
  return (
    <div className={className}>
      <h3 className="label">Background picture</h3>
      <div className="rail -mx-1.5 p-1.5 lg:grid lg:grid-cols-3 lg:gap-2 lg:overflow-visible" role="group" aria-label="Background picture">
        {theme.views.map(({ id, label, theme: t }) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className="group w-28 min-w-0 shrink-0 self-start snap-start text-left lg:w-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.scene!.src.replace(".webp", "-sm.webp")} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover ring-accent ring-offset-2 ring-offset-bg group-aria-pressed:ring-3" />
            <span className="mt-1.5 block text-[13px] leading-tight font-semibold">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
