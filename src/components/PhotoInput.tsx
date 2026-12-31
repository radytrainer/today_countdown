"use client";
import { ArrowLeft, ImagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { type Design, MAX_PHOTOS, type Photo } from "@/lib/design";
import { readPhoto } from "@/lib/export";
import { toast } from "@/store";

interface Props {
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
  label: string;
  /** Also offer zoom and position for the selected photo. */
  adjust?: boolean;
}

const LOOKS: [Design["photoLook"], string, string][] = [["auto", "Best match", "Chosen for this style"], ["blend", "Blend", "Melts into the background"], ["blur", "Blur", "Sharp photo, soft background"], ["fit", "Fit", "Inside the design"]];
/** How the photos sit in the profile picture. */
export function LookPicker({ value, onChange }: { value: Design["photoLook"]; onChange: (v: Design["photoLook"]) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Photo look">
      {LOOKS.map(([id, label, hint]) => (
        <button key={id} aria-pressed={value === id} onClick={() => onChange(id)} className="min-h-14 rounded-xl border border-line bg-surface px-3 py-2 text-left aria-pressed:border-accent aria-pressed:bg-accent-soft">
          <span className="block text-[15px] font-semibold">{label}</span><span className="block text-sm text-muted">{hint}</span>
        </button>
      ))}
    </div>
  );
}

/** Adds, orders and removes the user's photos. Everything stays on the device. */
export function PhotoStrip({ photos, onChange, label, adjust = false }: Props) {
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState(0);
  const at = Math.min(picked, photos.length - 1);
  const photo = photos[at];
  const room = MAX_PHOTOS - photos.length;

  const take = async (list: FileList | null) => {
    const files = [...(list ?? [])];
    if (!files.length || busy) return;
    setBusy(true);
    const added: Photo[] = [];
    for (const file of files.slice(0, room)) {
      // Photos that share the picture are drawn smaller, so they can be stored smaller
      try { added.push({ src: await readPhoto(file, photos.length + files.length > 1 ? 900 : 1300), zoom: 1, x: 0, y: 0 }); } catch (e) { toast(e instanceof Error ? e.message : "The photo could not be read.", "error"); }
    }
    if (files.length > room) toast(`You can use up to ${MAX_PHOTOS} photos. The rest were left out.`, "error");
    if (added.length) { onChange([...photos, ...added]); setPicked(photos.length); }
    setBusy(false);
  };
  const patch = (p: Partial<Photo>) => onChange(photos.map((x, i) => (i === at ? { ...x, ...p } : x)));
  const earlier = () => { const next = [...photos]; [next[at - 1], next[at]] = [next[at], next[at - 1]]; onChange(next); setPicked(at - 1); };
  const slider = (name: string, key: "zoom" | "x" | "y", min: number, max: number) => (
    <label className="block text-sm font-semibold">{name}<input type="range" min={min} max={max} step={0.02} value={photo[key]} onChange={(e) => patch({ [key]: +e.target.value })} /></label>
  );
  const drop = { onDragOver: (e: React.DragEvent) => e.preventDefault(), onDrop: (e: React.DragEvent) => { e.preventDefault(); if (room) void take(e.dataTransfer.files); } };
  const input = <input type="file" accept="image/*" multiple className="sr-only" disabled={busy} onChange={(e) => { void take(e.target.files).finally(() => { e.target.value = ""; }); }} />;

  if (!photo) return (
    <label className="flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-line px-4 py-4 text-center font-semibold transition-colors focus-within:border-accent hover:bg-sunken" {...drop}>
      <ImagePlus className="size-6 text-accent" aria-hidden />
      {busy ? "Preparing photos…" : label}
      <span className="text-sm font-normal text-muted">Up to {MAX_PHOTOS}. They never leave this device</span>
      {input}
    </label>
  );
  return (
    <div {...drop}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Your photos">
        {photos.map((x, i) => (
          <button key={i} aria-pressed={i === at} aria-label={`Photo ${i + 1}`} onClick={() => setPicked(i)} className="relative size-16 overflow-hidden rounded-xl border-2 border-line aria-pressed:border-accent">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.src} alt="" className="size-full object-cover" />
            <span className="absolute bottom-1 left-1 grid size-5 place-items-center rounded-full bg-black/65 text-xs font-bold text-white">{i + 1}</span>
          </button>
        ))}
        {room > 0 && (
          <label className="grid size-16 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line transition-colors focus-within:border-accent hover:bg-sunken">
            <ImagePlus className={`size-6 text-accent ${busy ? "animate-pulse" : ""}`} aria-hidden /><span className="sr-only">{busy ? "Preparing photos…" : "Add another photo"}</span>
            {input}
          </label>
        )}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 text-[15px] font-semibold">
        <button className="flex min-h-11 items-center gap-1.5" onClick={() => onChange(photos.filter((_, i) => i !== at))}><Trash2 className="size-4" aria-hidden />Remove photo {photos.length > 1 && at + 1}</button>
        {at > 0 && <button className="flex min-h-11 items-center gap-1.5" onClick={earlier}><ArrowLeft className="size-4" aria-hidden />Move earlier</button>}
      </div>
      {adjust && <div className="mt-1">{slider("Zoom", "zoom", 1, 3)}{slider("Move left or right", "x", -1, 1)}{slider("Move up or down", "y", -1, 1)}</div>}
    </div>
  );
}
