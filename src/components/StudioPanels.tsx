"use client";
import { Ban } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { QuoteSwitch } from "@/components/Quotes";
import { getCategory } from "@/designs/categories";
import { type DesignKind, REGISTRY, getFrame, getProfile, getTheme, themeOf } from "@/designs/registry";
import type { Palette as Colors } from "@/designs/types";
import { type Background, type Design, type Layer, TEXT_LIMITS, type TextField, resolveText } from "@/lib/design";
import { FEATURES, KINDS } from "@/lib/features";
import { FONT_CHOICES, ensureFonts } from "@/lib/fonts";
import type { useDraft } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { LogoInput, NameStylePicker, ViewPicker } from "./Extras";
import { kindView, sampleFor } from "./Gallery";
import { LookPicker, PhotoStrip } from "./PhotoInput";
import { ProvinceMap } from "./ProvinceMap";

/* The editing panels. The desktop studio and the phone editor both use them. */
export type PanelProps = { design: Design; update: ReturnType<typeof useDraft.getState>["update"] };

export function Picker({ kind, design, update }: PanelProps & { kind: DesignKind }) {
  const key = `${kind}Id` as const;
  const choose = (id: string) => update((d) => ({ [key]: id, ...(kind === "theme" && { view: "" }), colors: { ...d.colors, [kind]: {} } }));
  return (
    <>
      {kind === "theme" && <Views design={design} update={update} className="mb-6" />}
      <h2 className="label">{kind === "profile" ? "Profile picture" : kind === "frame" ? "Frame" : "Theme"}</h2>
      <div className="rail -mx-4 px-4 pt-1.5 pb-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
        {kind === "frame" && (
          <button className="group w-28 shrink-0 snap-start text-left lg:w-auto" aria-pressed={design.frameId === "none"} onClick={() => choose("none")}>
            <span className="grid aspect-[4/5] place-items-center rounded-xl border-2 border-dashed border-line text-muted ring-accent ring-offset-2 ring-offset-bg group-aria-pressed:ring-3"><Ban className="size-7" aria-hidden /></span>
            <span className="mt-2 block text-sm font-semibold">No frame</span>
          </button>
        )}
        {REGISTRY[kind].map((d) => (
          <button key={d.id} className="group w-28 shrink-0 snap-start text-left lg:w-auto" aria-pressed={design[key] === d.id} onClick={() => choose(d.id)}>
            <DesignCanvas design={sampleFor(kind, d)} {...kindView[kind]} label="" className={`ring-accent ring-offset-2 ring-offset-bg group-aria-pressed:ring-3 ${kind === "profile" ? "rounded-full" : "rounded-xl"}`} />
            <span className="mt-2 block truncate text-sm font-semibold">{d.name}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Choosing a picture also brings its colours, and replaces a photo or plain colour behind the theme. */
export function Views({ design, update, className }: PanelProps & { className?: string }) {
  return <ViewPicker theme={getTheme(design.themeId)} value={design.background.kind === "theme" ? design.view : null} className={className}
    onChange={(view) => update((d) => ({ view, colors: { ...d.colors, theme: {} }, background: { ...d.background, kind: "theme" } }))} />;
}

export function TextPanel({ design, update }: PanelProps) {
  const t = resolveText(design, new Date());
  const set = (k: TextField, v: string) => update((d) => ({ text: { ...d.text, [k]: v } }));
  const field = (k: TextField, label: string, area = false) => {
    const props = { id: `f-${k}`, value: t[k], maxLength: TEXT_LIMITS[k], className: "field", onChange: (e: { target: { value: string } }) => set(k, e.target.value) };
    return (
      <div>
        <label className="label" htmlFor={`f-${k}`}>{label}<span className="font-normal text-muted tabular-nums">{t[k].length}/{TEXT_LIMITS[k]}</span></label>
        {area ? <textarea rows={3} {...props} /> : <input {...props} />}
      </div>
    );
  };
  return (
    <div className="flex flex-col gap-5">
      {field("headline", "Headline")}
      <div>
        {field("message", "Message", true)}
        <h3 className="mt-3 mb-2 text-sm text-muted">Or borrow one of ours</h3>
        <div className="flex flex-col gap-2">
          {getCategory(design.category).quotes.map((q) => <button key={q} aria-pressed={t.message === q} onClick={() => set("message", q)} className="min-h-11 rounded-xl bg-sunken px-3.5 py-2 text-left text-[15px] aria-pressed:bg-accent-soft aria-pressed:font-semibold">{q}</button>)}
        </div>
        <QuoteSwitch design={design} update={update} className="mt-3 w-full" />
        <p className="text-sm text-muted">A new one that fits the theme every 20 seconds, taking turns with a message you type yourself.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">{field("nameA", "First name")}{field("nameB", "Second name")}</div>
      <div>
        <h2 className="label">Name style</h2>
        <NameStylePicker value={design.nameStyle} onChange={(nameStyle) => update({ nameStyle })} />
        {design.nameStyle !== "classic" && (
          <div className="mt-3 flex w-fit rounded-full bg-sunken p-1" role="group" aria-label="Where the names go">
            {(["bottom", "top"] as const).map((s) => <button key={s} aria-pressed={design.nameSpot === s} onClick={() => update({ nameSpot: s })} className="min-h-10 rounded-full px-4 text-sm font-semibold text-muted aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-card">{s === "top" ? "Names on top" : "Names at the bottom"}</button>)}
          </div>
        )}
      </div>
      {FEATURES.profiles && field("caption", "Avatar quote")}
      <fieldset>
        <legend className="label">A date that matters</legend>
        <div className="grid grid-cols-2 gap-3">
          <input type="date" aria-label="Date" className="field" value={design.milestone.date} onChange={(e) => update((d) => ({ milestone: { ...d.milestone, date: e.target.value } }))} />
          <input aria-label="What it is" className="field" placeholder="us, graduation…" maxLength={28} value={design.milestone.label} onChange={(e) => update((d) => ({ milestone: { ...d.milestone, label: e.target.value } }))} />
        </div>
        <p className="mt-2 text-sm text-muted">{t.milestone ? `Shows as “${t.milestone}”.` : "Past dates count the days since. Future dates count down."}</p>
      </fieldset>
    </div>
  );
}

export function StylePanel({ design, update }: PanelProps) {
  const [layer, setLayer] = useState<Layer>("theme");
  const frame = getFrame(design.frameId);
  const def = layer === "theme" ? themeOf(design) : layer === "profile" ? getProfile(design.profileId) : frame;
  useEffect(() => { void ensureFonts(FONT_CHOICES.map((f) => f.spec.family)); }, []);
  const set = (k: keyof Colors, v: string) => update((d) => ({ colors: { ...d.colors, [layer]: { ...d.colors[layer], [k]: v } } }));
  const labels: [keyof Colors, string][] = [["bg", "Base"], ["bg2", "Second base"], ["ink", "Text and lines"], ["accent", "Accent"], ["accent2", "Second accent"]];
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="label">Font</h2>
        <div className="grid grid-cols-3 gap-2">
          <FontButton on={!design.fontId} label="Original" onClick={() => update({ fontId: null })}>Aa</FontButton>
          {FONT_CHOICES.map((f) => (
            <FontButton key={f.id} on={design.fontId === f.id} label={f.label} onClick={() => update({ fontId: f.id })} style={{ fontFamily: `"${f.spec.family}"`, fontWeight: f.spec.weight ?? 400, fontStyle: f.spec.style }}>Aa 12</FontButton>
          ))}
        </div>
      </div>
      <div>
        <h2 className="label">Colors</h2>
        {KINDS.length > 1 && <div className="mb-3 grid auto-cols-fr grid-flow-col rounded-full bg-sunken p-1" role="group" aria-label="Recolor">
          {KINDS.map((l) => <button key={l} aria-pressed={layer === l} onClick={() => setLayer(l)} className="min-h-10 rounded-full text-sm font-semibold capitalize text-muted aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-card">{l}</button>)}
        </div>}
        {def ? (
          <>
            <ul className="divide-y divide-line">
              {labels.map(([k, label]) => <li key={k}><ColorRow label={label} value={design.colors[layer][k] ?? def.palette[k]} onChange={(v) => set(k, v)} /></li>)}
            </ul>
            <button className="btn-quiet mt-3 w-full" disabled={!Object.keys(design.colors[layer]).length} onClick={() => update((d) => ({ colors: { ...d.colors, [layer]: {} } }))}>Restore original colors</button>
          </>
        ) : <p className="text-muted">There is no frame on this design. Pick one in the Frame tab to recolor it.</p>}
      </div>
    </div>
  );
}
function FontButton({ on, label, children, style, onClick }: { on: boolean; label: string; children: ReactNode; style?: React.CSSProperties; onClick: () => void }) {
  return (
    <button aria-pressed={on} onClick={onClick} className="flex h-20 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border border-line bg-surface aria-pressed:border-accent aria-pressed:bg-accent-soft">
      <span className="text-2xl leading-8" style={style} aria-hidden>{children}</span><span className="text-sm">{label}</span>
    </button>
  );
}
function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex min-h-12 items-center justify-between gap-3 text-[15px]">{label}
      <span className="flex items-center gap-3 text-sm text-muted uppercase tabular-nums">{value}<input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-surface p-1" /></span>
    </label>
  );
}

export function PhotoPanel({ design, update, onAvatar, onPoster }: PanelProps & { onAvatar: () => void; onPoster: () => void }) {
  const { photos, background: bg } = design;
  const theme = getTheme(design.themeId), words = resolveText(design, new Date());
  const setBg = (p: Partial<Background>) => update((d) => ({ background: { ...d.background, ...p } }));
  const setPhotos = (next: Design["photos"]) => update((d) => ({
    photos: next,
    // The first photo shows up straight away; without any, the theme art comes back
    ...(!next.length && d.background.kind === "photo" && { background: { ...d.background, kind: "theme" as const } }),
    ...(next.length && !d.photos.length && { background: { ...d.background, kind: getTheme(d.themeId).portrait || getTheme(d.themeId).link ? "theme" as const : "photo" as const } }),
  }));
  const slider = (label: string, value: number, min: number, max: number, step: number, on: (v: number) => void) => (
    <label className="block text-sm font-semibold">{label}<input type="range" min={min} max={max} step={step} value={value} onChange={(e) => on(+e.target.value)} /></label>
  );
  const kinds: [Background["kind"], string][] = [["theme", "Theme art"], ["photo", "Photo"], ["gradient", "Gradient"], ["solid", "Solid"]];
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="label">{theme.link ? "Two provinces, two photos" : "Photos"}</h2>
        {theme.link ? <ProvinceMap link={design.link} photos={photos} names={[words.nameA, words.nameB]} onChange={(next) => update((d) => ({ ...next, background: { ...d.background, kind: d.background.kind === "photo" ? "theme" : d.background.kind } }))} /> : <>
        <PhotoStrip photos={photos} onChange={setPhotos} label="Add photos" adjust />
        <p className="mt-2 text-sm text-muted">{getTheme(design.themeId).portrait ? "Shown as a round portrait. Choose Photo below to fill the whole background instead." : `Fills the background when Photo is chosen below.${FEATURES.profiles ? " Also used in your profile picture." : ""}`}</p>
        </>}
      </div>
      {FEATURES.profiles && !!photos.length && (
        <div>
          <h2 className="label">Look in your profile picture</h2>
          <LookPicker value={design.photoLook} onChange={(photoLook) => { update({ photoLook }); onAvatar(); }} />
        </div>
      )}
      <div>
        <h2 className="label">Company logo or picture</h2>
        <LogoInput value={design.logo} onChange={(logo) => { update({ logo }); onPoster(); }} />
        <p className="mt-2 text-sm text-muted">Shown on the countdown, live screen and downloads. The theme makes room for it.</p>
      </div>
      <div>
        <h2 className="label">Countdown background</h2>
        <div className="grid grid-cols-2 gap-2">
          {kinds.map(([k, label]) => <button key={k} disabled={k === "photo" && !photos.length} aria-pressed={bg.kind === k} onClick={() => setBg({ kind: k })} className="min-h-12 rounded-xl border border-line bg-surface text-[15px] font-semibold disabled:opacity-45 aria-pressed:border-accent aria-pressed:bg-accent-soft">{label}</button>)}
        </div>
        <Views design={design} update={update} className="mt-4" />
        <div className="mt-3">
          {bg.kind === "photo" && slider("Theme tint over photo", bg.dim, 0, 0.9, 0.02, (dim) => setBg({ dim }))}
          {(bg.kind === "solid" || bg.kind === "gradient") && <ColorRow label={bg.kind === "solid" ? "Color" : "From"} value={bg.from} onChange={(from) => setBg({ from })} />}
          {bg.kind === "gradient" && <><ColorRow label="To" value={bg.to} onChange={(to) => setBg({ to })} />{slider("Direction", bg.angle, 0, 360, 5, (angle) => setBg({ angle }))}</>}
        </div>
      </div>
    </div>
  );
}
