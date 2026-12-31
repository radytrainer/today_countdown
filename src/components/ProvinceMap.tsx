"use client";
import { ImagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { PROVINCES } from "@/designs/themes/cambodia";
import { MAP_H, type ProvinceId, SHAPES } from "@/lib/cambodia-map";
import type { Photo } from "@/lib/design";
import { readPhoto } from "@/lib/export";
import { type Link, type Side, distanceKm, movePlace, photoIndex, putPhoto } from "@/lib/link";
import { toast } from "@/store";

interface Props { link: Link; photos: Photo[]; names: [string, string]; onChange: (p: { link: Link; photos: Photo[] }) => void }
const BY_NAME = [...PROVINCES].sort((a, b) => a.name.localeCompare(b.name));
const SIDES = [0, 1] as const;

/** Tap two provinces on the map and give each one a photo. */
export function ProvinceMap({ link, photos, names, onChange }: Props) {
  const [side, setSide] = useState<Side>(0);
  const [busy, setBusy] = useState<Side | null>(null);
  const photoOf = (s: Side): Photo | undefined => photos[photoIndex(link, s)];
  const who = (s: Side) => names[s].trim() || (s ? "Second person" : "First person");
  const move = (s: Side, id: ProvinceId) => onChange({ link: movePlace(link, s, id), photos });
  /** One tap for each person: the turn passes on by itself. */
  const tap = (id: ProvinceId) => {
    const taken = link.places.indexOf(id);
    if (taken >= 0) return setSide(taken as Side);
    move(side, id);
    setSide((1 - side) as Side);
  };
  const add = async (s: Side, file?: File) => {
    if (!file || busy !== null) return;
    setBusy(s);
    try { onChange(putPhoto(link, photos, s, { src: await readPhoto(file, 900), zoom: 1, x: 0, y: 0 })); setSide(s); } catch (e) { toast(e instanceof Error ? e.message : "The photo could not be read.", "error"); }
    setBusy(null);
  };
  const shot = photoOf(side);
  const slider = (name: string, key: "zoom" | "x" | "y", min: number, max: number) => shot && (
    <label className="block text-sm font-semibold">{name}<input type="range" min={min} max={max} step={0.02} value={shot[key]} onChange={(e) => onChange(putPhoto(link, photos, side, { ...shot, [key]: +e.target.value }))} /></label>
  );

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5">
        {SIDES.map((s) => {
          const photo = photoOf(s);
          return (
            <div key={s} className={`min-w-0 rounded-2xl border-2 p-2.5 transition-colors ${side === s ? "border-accent bg-accent-soft" : "border-line bg-surface"}`}>
              <div className="flex items-center"><button className="flex min-h-8 min-w-0 flex-1 items-center gap-2 text-left text-sm font-semibold" aria-pressed={side === s} onClick={() => setSide(s)}>
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink" aria-hidden>{s + 1}</span><span className="truncate">{who(s)}</span>
              </button>
                {photo && <button className="-my-1.5 -mr-1.5 grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-sunken" aria-label={`Remove the photo of ${who(s)}`} onClick={() => onChange(putPhoto(link, photos, s, null))}><Trash2 className="size-5" /></button>}</div>
              <select className="field mt-1.5 min-h-11 px-2.5" aria-label={`Province of ${who(s)}`} value={link.places[s]} onChange={(e) => { move(s, e.target.value as ProvinceId); setSide(s); }}>
                {BY_NAME.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <div className="mt-1.5">
                <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line bg-surface px-2 text-sm font-semibold focus-within:border-accent hover:bg-sunken">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {photo ? <img src={photo.src} alt="" className="size-8 shrink-0 rounded-lg object-cover" /> : <ImagePlus className="size-5 shrink-0 text-accent" aria-hidden />}
                  <span className="truncate">{busy === s ? "Preparing…" : photo ? "Change" : "Add photo"}</span><span className="sr-only"> for {who(s)}</span>
                  <input type="file" accept="image/*" className="sr-only" disabled={busy !== null} onChange={(e) => { void add(s, e.target.files?.[0]); e.target.value = ""; }} />
                </label>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm font-medium" aria-live="polite">Tap a province for <b className="text-accent">{who(side)}</b>. Now {distanceKm(link.places)} km apart.</p>
      <svg viewBox={`-12 -12 1024 ${MAP_H + 24}`} className="mt-1 block w-full touch-manipulation" role="group" aria-label="Map of Cambodia">
        {PROVINCES.map(({ id, name }) => {
          const p = id as ProvinceId, taken = link.places.indexOf(p), [x, y] = SHAPES[p].at;
          // Small provinces get a wider area to tap; the lists above do the same job for keyboards
          const small = ["phnom-penh", "kep", "pailin"].includes(id);
          return (
            <g key={id} role="button" aria-label={name} aria-pressed={taken >= 0} onClick={() => tap(p)} className="group cursor-pointer">
              <title>{name}</title>
              <path d={SHAPES[p].map} strokeWidth={3} strokeLinejoin="round" className={`stroke-surface transition-colors ${taken >= 0 ? "fill-accent" : "fill-muted/35 group-hover:fill-accent/45"}`} />
              {small && <circle cx={x} cy={y} r={40} fill="transparent" />}
            </g>
          );
        })}
        <g className="pointer-events-none">
          <path d={`M${SHAPES[link.places[0]].at.join(" ")}L${SHAPES[link.places[1]].at.join(" ")}`} strokeWidth={9} strokeDasharray="2 20" strokeLinecap="round" className="stroke-ink" />
          {SIDES.map((s) => { const [x, y] = SHAPES[link.places[s]].at; return <g key={s}><circle cx={x} cy={y} r={34} strokeWidth={7} className={side === s ? "fill-ink stroke-surface" : "fill-accent stroke-surface"} /><text x={x} y={y + 13} textAnchor="middle" fontSize={38} fontWeight={700} className={side === s ? "fill-surface" : "fill-accent-ink"}>{s + 1}</text></g>; })}
        </g>
      </svg>
      {shot && <div className="mt-2"><h3 className="label">Photo of {who(side)}</h3>{slider("Zoom", "zoom", 1, 3)}{slider("Move left or right", "x", -1, 1)}{slider("Move up or down", "y", -1, 1)}</div>}
      <p className="mt-1 text-xs text-muted">Photos stay on this device. Map © <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></p>
    </div>
  );
}
