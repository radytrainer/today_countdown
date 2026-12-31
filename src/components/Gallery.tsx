"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, Heart, Maximize2, Search, SearchX, Type, WandSparkles, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import { getCategory } from "@/designs/categories";
import { type AnyDef, type DesignKind, REGISTRY, THEMES, getTheme, themeOf } from "@/designs/registry";
import type { CategoryId } from "@/designs/types";
import { type Design, TEXT_LIMITS, createDesign } from "@/lib/design";
import type { RenderKind } from "@/lib/render";
import { useDraft, usePrefs } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { ExportDialog } from "./ExportDialog";
import { openLive } from "./Live";
import { LogoInput, NameStylePicker, ViewPicker } from "./Extras";
import { LookPicker, PhotoStrip } from "./PhotoInput";
import { ProvinceMap } from "./ProvinceMap";
import { useReady } from "./Providers";
import { CategoryChips, Empty, Modal } from "./ui";
import { isPhone } from "./usePhone";

const COPY = {
  theme: { title: "Themes", intro: "All 25 Cambodian provinces, fifteen real photo scenes for love and life, five illustrated classics, and a map that joins two provinces.", use: "Use this countdown" },
  frame: { title: "Frames", intro: "Ten borders for every status and one for each of Cambodia's 25 provinces. Every frame works with every theme.", use: "Use this frame" },
  profile: { title: "Profile pictures", intro: "Avatars made to be recognized at thumbnail size, twenty by status, eight for technology, 25 by province, five more of Phnom Penh and four more of Siem Reap. Add your name or photos and save.", use: "Open in studio" },
} as const;

const EDITIONS = [["cambodia", "Cambodia"], ["2027", "2027 edition"], ["tech", "Technology"], ["classic", "Classics"]] as const;
type Edition = (typeof EDITIONS)[number][0];
const editionOf = (d: AnyDef): Edition => d.collection ?? "classic";
/** These are about a place or a field, so the status filter does not apply to them. */
const hasNoStatus = (e: Edition | null) => e === "cambodia" || e === "tech";
/** Second line under a design: the landmark for places, the field for technology, the status for everything else. */
export const subtitleOf = (d: AnyDef) => d.place ?? getCategory(d.category).label;

const SAMPLES = new Map<string, Design>();
/** A stock design that shows off one registry entry. */
export function sampleFor(kind: DesignKind, def: AnyDef): Design {
  let d = SAMPLES.get(def.id);
  if (!d) {
    d = { ...createDesign(def.category), id: def.id };
    if (kind === "theme") d.themeId = def.id;
    if (kind === "frame") d.frameId = def.id;
    if (kind === "profile") d.profileId = def.id;
    SAMPLES.set(def.id, d);
  }
  return d;
}
export const kindView: Record<DesignKind, { kind: RenderKind; ratio: number }> = {
  theme: { kind: "poster", ratio: 1.25 }, frame: { kind: "frame-sample", ratio: 1.25 }, profile: { kind: "profile", ratio: 1 },
};

export function FavoriteButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { favorites, toggleFavorite } = usePrefs();
  const on = favorites.includes(id);
  return (
    <button className={`icon-btn ${className}`} aria-pressed={on} aria-label={`Favorite ${name}`} onClick={() => toggleFavorite(id)}>
      <motion.span key={String(on)} initial={{ scale: 0.6 }} animate={{ scale: 1 }}><Heart className={`size-5 ${on ? "fill-accent text-accent" : ""}`} /></motion.span>
    </button>
  );
}

export function Gallery({ kind }: { kind: DesignKind }) {
  const list = REGISTRY[kind];
  const copy = COPY[kind];
  const ready = useReady();
  const { favorites, recent } = usePrefs();
  const params = useSearchParams();
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [edition, setEdition] = useState<Edition | null>(EDITIONS.find(([e]) => e === params.get("edition"))?.[0] ?? null);
  const [only, setOnly] = useState<"favorites" | "recent" | null>(null);
  const [query, setQuery] = useState("");
  const [openId, setOpen] = useState<string | null>(null);
  const q = useDeferredValue(query.trim().toLowerCase());
  const shown = useMemo(() => {
    const hits = list.filter((d) =>
      (!category || (d.category === category && !hasNoStatus(editionOf(d)))) &&
      (!edition || editionOf(d) === edition) &&
      (!only || (only === "favorites" ? favorites : recent).includes(d.id)) &&
      (!q || [d.name, d.description, subtitleOf(d), ...d.tags].join(" ").toLowerCase().includes(q)));
    return only === "recent" ? hits.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id)) : hits;
  }, [list, category, edition, only, favorites, recent, q]);
  const reset = () => { setCategory(null); setEdition(null); setOnly(null); setQuery(""); };

  return (
    <div className="page py-5 sm:py-8 lg:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{copy.title}</h1>
      <p className="mt-2 max-w-[60ch] text-lg text-muted max-sm:hidden">{copy.intro}</p>
      <div className="mt-4 flex flex-col gap-3 sm:mt-6 lg:flex-row lg:items-center">
        <div className="relative lg:w-80">
          <Search className="pointer-events-none absolute top-3 left-3.5 size-5 text-muted" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by mood, color or name" aria-label={`Search ${copy.title.toLowerCase()}`} className="field pr-11 pl-11 [&::-webkit-search-cancel-button]:hidden" />
          {query && <button className="absolute top-0 right-0 grid size-11 place-items-center" aria-label="Clear search" onClick={() => setQuery("")}><X className="size-4" /></button>}
        </div>
        <div className="rail -mx-4 px-4 sm:mx-0 sm:px-0">
          {EDITIONS.filter(([e]) => list.some((d) => editionOf(d) === e)).map(([e, label]) => <button key={e} className="chip" aria-pressed={edition === e} onClick={() => { setEdition(edition === e ? null : e); if (hasNoStatus(e)) setCategory(null); }}>{label}</button>)}
          <button className="chip" aria-pressed={only === "favorites"} onClick={() => setOnly(only === "favorites" ? null : "favorites")}><Heart className="size-4" />Favorites</button>
          <button className="chip" aria-pressed={only === "recent"} onClick={() => setOnly(only === "recent" ? null : "recent")}>Recently used</button>
        </div>
      </div>
      {!hasNoStatus(edition) && <CategoryChips all value={category} onChange={setCategory} className="-mx-4 mt-3 px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0" />}
      <p className="sr-only" role="status">{shown.length} designs shown</p>

      {ready && !shown.length ? (
        <div className="mt-8">
          <Empty icon={only === "favorites" && !q ? Heart : SearchX} title={only === "favorites" && !q ? "No favorites here yet" : only === "recent" && !q ? "Nothing used yet" : "No designs match"} text={only === "favorites" && !q ? "Tap the heart on any design and it will wait for you here." : only === "recent" && !q ? "Designs you open in the studio show up here." : "Try another word, or clear the filters to see everything."}>
            <button className="btn-primary" onClick={reset}>Show all designs</button>
          </Empty>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-3 lg:gap-y-9 xl:grid-cols-5">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((d) => (
              <motion.li key={d.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22 }}>
                <button className="group block w-full text-left" onClick={() => setOpen(d.id)} aria-label={`Preview ${d.name}`}>
                  <DesignCanvas design={sampleFor(kind, d)} {...kindView[kind]} label="" className={`shadow-card transition-transform duration-300 group-hover:-translate-y-1.5 ${kind === "profile" ? "rounded-full" : "rounded-2xl"}`} />
                </button>
                <div className="mt-2.5 flex items-start justify-between">
                  <div className="min-w-0 pt-1">
                    <h2 className="truncate font-sans text-base font-bold">{d.name}</h2>
                    <p className="truncate text-sm text-muted">{subtitleOf(d)}</p>
                  </div>
                  <FavoriteButton id={d.id} name={d.name} className="-mr-1.5" />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {openId && <Preview kind={kind} list={shown.some((d) => d.id === openId) ? shown : list} id={openId} onId={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Preview({ kind, list, id, onId, onClose }: { kind: DesignKind; list: AnyDef[]; id: string; onId: (id: string) => void; onClose: () => void }) {
  const router = useRouter();
  const { update, design: draft } = useDraft();
  const touch = usePrefs((s) => s.touch);
  const index = Math.max(0, list.findIndex((d) => d.id === id));
  const def = list[index];
  const [tryTheme, setTryTheme] = useState("");
  const [caption, setCaption] = useState<string>();
  // Start from what the user already told us, so trying another theme keeps their name and photos
  const [name, setName] = useState(draft.text.nameA);
  const [other, setOther] = useState(draft.text.nameB);
  const [photos, setPhotos] = useState(draft.photos);
  const [link, setLink] = useState(draft.link);
  const [photoLook, setLook] = useState(draft.photoLook);
  const [nameStyle, setNameStyle] = useState(draft.nameStyle);
  const [logo, setLogo] = useState(draft.logo);
  const named = !!(name?.trim() || other?.trim());
  const [fill, setFill] = useState(draft.background.kind === "photo");
  const [exporting, setExporting] = useState(false);
  const [chosen, setView] = useState({ of: draft.themeId, id: draft.view });
  // A picture belongs to its theme; stepping to the next theme starts with that one's first
  const picked = chosen.of === def.id ? chosen.id : "";
  const base = sampleFor(kind, def);
  const design = useMemo<Design>(() => ({
    ...base,
    themeId: kind === "frame" && tryTheme ? tryTheme : base.themeId,
    view: kind === "theme" ? picked : "",
    text: { ...(caption !== undefined && { caption }), ...(name !== undefined && { nameA: name }), ...(other !== undefined && { nameB: other }) },
    photos,
    link,
    photoLook,
    nameStyle,
    nameSpot: draft.nameSpot,
    logo: kind === "theme" ? logo : null,
    background: { ...base.background, kind: photos.length && kind === "theme" && !getTheme(def.id).link && (fill || !getTheme(def.id).portrait) ? "photo" : "theme" },
  }), [base, def.id, kind, picked, tryTheme, caption, name, other, photos, link, photoLook, nameStyle, draft.nameSpot, logo, fill]);
  const view = kind === "frame" && tryTheme ? { kind: "poster" as const, ratio: 1.25 } : kindView[kind];
  const step = (n: number) => onId(list[(index + n + list.length) % list.length].id);

  const place = def.place ? def : null;
  const credit = kind === "theme" ? themeOf(design).credit : def.credit;
  const credits = ("credits" in def && def.credits) || (credit ? [credit] : []);
  const words = place ? { ...getCategory(def.category), nameA: "", nameB: "" } : getCategory(def.category);
  const apply = () => {
    update((d) => ({
      category: place ? d.category : def.category,
      ...(kind === "theme" && { themeId: def.id, view: picked, colors: { ...d.colors, theme: {} }, text: { ...d.text, ...design.text }, photos, link, nameStyle, logo, background: { ...d.background, kind: design.background.kind } }),
      ...(kind === "frame" && { frameId: def.id, colors: { ...d.colors, frame: {} }, ...(tryTheme && { themeId: tryTheme, colors: { ...d.colors, frame: {}, theme: {} } }) }),
      ...(kind === "profile" && { profileId: def.id, colors: { ...d.colors, profile: {} }, text: { ...d.text, ...design.text }, photos, photoLook, nameStyle, ...(!photos.length && d.background.kind === "photo" && { background: { ...d.background, kind: "theme" as const } }) }),
    }));
    touch(def.id);
  };
  const edit = () => { apply(); router.push(`/studio?panel=${kind === "theme" && isPhone() ? "text" : kind}`); };
  const use = () => { apply(); openLive(router); };

  if (exporting) return <ExportDialog design={design} open onClose={() => setExporting(false)} initial="avatar" />;
  return (
    <Modal open onClose={onClose} title={def.name} wide phoneFull>
      <div className="grid grid-cols-1 gap-6 p-5 pt-2 md:grid-cols-2" onKeyDown={(e) => { if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        {/* With photos the preview stays in view on phones, so the effect of each choice can be seen */}
        <div className={`mx-auto w-full md:max-w-none ${kind === "profile" && photos.length ? "sticky top-0 z-10 max-w-52 self-start md:static" : "relative max-w-60 sm:max-w-72"}`}>
          <DesignCanvas design={design} {...view} live label={`${def.name} live preview`} className={`shadow-card ${kind === "profile" ? "rounded-full" : "rounded-2xl"}`} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <p className="text-lg max-sm:hidden">{def.description}</p>
          {credits.map((k) => <p key={k.title} className="text-sm text-muted max-sm:order-last">Photo: {k.url ? <a className="underline underline-offset-2" href={k.url} target="_blank" rel="noreferrer">{k.title}</a> : k.title} by {k.by}{k.license && `, ${k.license}`}, edited</p>)}
          {kind !== "theme" && <p className="text-[15px] text-muted">{subtitleOf(def)}: {def.tags.filter((t) => t !== def.place).join(", ")}</p>}
          {kind === "theme" && (
            <>
              <ViewPicker theme={getTheme(def.id)} value={design.background.kind === "theme" ? picked : null} onChange={(id) => { setView({ of: def.id, id }); setFill(false); }} />
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label" htmlFor="tname">Your name</label><input id="tname" className="field" autoComplete="given-name" placeholder={words.nameA || "Add a name"} maxLength={TEXT_LIMITS.nameA} value={name ?? ""} onChange={(e) => setName(e.target.value || undefined)} /></div>
                <div><label className="label" htmlFor="tother">Second name</label><input id="tother" className="field" autoComplete="off" placeholder={words.nameB || "Optional"} maxLength={TEXT_LIMITS.nameB} value={other ?? ""} onChange={(e) => setOther(e.target.value || undefined)} /></div>
              </div>
              {named && <div><h3 className="label">Name style</h3><NameStylePicker value={nameStyle} onChange={setNameStyle} className="-mx-5 overflow-x-auto px-5 pb-1" /></div>}
              {getTheme(def.id).link
                ? <ProvinceMap link={link} photos={photos} names={[name ?? getTheme(def.id).words?.nameA ?? "", other ?? getTheme(def.id).words?.nameB ?? ""]} onChange={(next) => { setLink(next.link); setPhotos(next.photos); }} />
                : <PhotoStrip photos={photos} onChange={setPhotos} label="Add your photos (optional)" />}
              <LogoInput simple value={logo} onChange={setLogo} />
              {!!photos.length && getTheme(def.id).portrait && (
                <div className="flex self-start rounded-full bg-sunken p-1" role="group" aria-label={`Where the ${photos.length > 1 ? "photos go" : "photo goes"}`}>
                  {([[false, "Portrait"], [true, "Background"]] as const).map(([v, l]) => <button key={l} aria-pressed={fill === v} onClick={() => setFill(v)} className="min-h-10 rounded-full px-4 text-sm font-semibold text-muted aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-card">{l}</button>)}
                </div>
              )}
            </>
          )}
          {kind === "frame" && (
            <div>
              <label className="label" htmlFor="try">Try it with a theme</label>
              <select id="try" className="field" value={tryTheme} onChange={(e) => setTryTheme(e.target.value)}>
                <option value="">Just the frame</option>
                {THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          )}
          {kind === "profile" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label" htmlFor="pname">Name</label><input id="pname" className="field" maxLength={TEXT_LIMITS.nameA} placeholder={place ? "Add a name" : undefined} value={name ?? words.nameA} onChange={(e) => setName(e.target.value)} /></div>
                <div><label className="label" htmlFor="pcap">Short quote</label><input id="pcap" className="field" maxLength={TEXT_LIMITS.caption} placeholder={place ? "Optional" : undefined} value={caption ?? (place ? "" : words.caption)} onChange={(e) => setCaption(e.target.value)} /></div>
              </div>
              {!!name?.trim() && !caption && <div><h3 className="label">Name style</h3><NameStylePicker value={nameStyle} onChange={setNameStyle} className="-mx-5 overflow-x-auto px-5 pb-1" /></div>}
              <PhotoStrip photos={photos} onChange={setPhotos} label="Add your photos" />
              {!!photos.length && <LookPicker value={photoLook} onChange={setLook} />}
            </>
          )}
          <div className="sticky bottom-0 z-10 -mx-5 mt-auto flex flex-wrap gap-2 bg-surface/92 px-5 py-3 backdrop-blur sm:mx-0 sm:px-0">
            {kind === "theme"
              ? <><button className="btn-primary flex-1 max-sm:px-3" onClick={use}><Maximize2 className="size-5 max-[359px]:hidden" />{COPY[kind].use}</button><button className="btn-quiet max-sm:px-4" onClick={edit}><WandSparkles className="size-5 phone:hidden" /><Type className="hidden size-5 phone:block" /><span className="phone:hidden">More edits</span><span className="hidden phone:inline">Text</span></button></>
              : <button className="btn-primary flex-1" onClick={edit}><WandSparkles className="size-5" />{COPY[kind].use}</button>}
            {kind === "profile" && <button className="btn-quiet flex-1" onClick={() => setExporting(true)}><Download className="size-5" />Download</button>}
          </div>
          <div className="flex items-center justify-between">
            <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous design"><ChevronLeft /></button>
            <FavoriteButton id={def.id} name={def.name} />
            <button className="icon-btn" onClick={() => step(1)} aria-label="Next design"><ChevronRight /></button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
