"use client";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/designs/categories";
import { THEMES, getTheme } from "@/designs/registry";
import { useDraft } from "@/store";
import { useReady } from "./Providers";

type Tab = "places" | "moods";
const PLACES = THEMES.filter((t) => t.collection === "cambodia");

/** A strip of photos under the countdown. Picking one changes the page, the live countdown and the studio together. */
export function PlacePicker({ className = "" }: { className?: string }) {
  const ready = useReady();
  const { design, update, setCategory } = useDraft();
  const [chosen, setTab] = useState<Tab | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const tab: Tab = chosen ?? (ready && !design.themeId.startsWith("cambodia-") ? "moods" : "places");
  const items = tab === "places"
    ? PLACES.map((t) => ({ id: t.id, label: t.name, src: t.scene!.src, focus: t.scene!.focus, pick: () => update((d) => ({ themeId: t.id, view: "", colors: { ...d.colors, theme: {} } })) }))
    : CATEGORIES.map((c) => { const t = getTheme(`2027-${c.id}`); return { id: t.id, label: c.label, src: t.scene!.src, focus: t.scene!.focus, pick: () => setCategory(c.id) }; });

  // Keep the current one in sight, moving only the strip and never the page
  useEffect(() => {
    const box = strip.current, on = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!box) return;
    box.scrollTo({ left: on ? on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2 : 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [design.themeId, tab, ready]);

  return (
    <div className={`min-w-0 ${className}`}>
      <div className="flex gap-6" role="group" aria-label="Choose a background by">
        {([["places", "25 places"], ["moods", "10 moods"]] as const).map(([id, label]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className="min-h-11 border-b-2 border-transparent text-base font-semibold text-white/75 transition-colors hover:text-white aria-pressed:border-white aria-pressed:text-white">{label}</button>
        ))}
      </div>
      <div ref={strip} className="place-strip rail relative -mx-4 mt-3 px-4 py-1.5 sm:-mx-6 sm:px-6 lg:-mx-10 lg:scroll-px-10 lg:px-10" role="group" aria-label={tab === "places" ? "Cambodian provinces" : "Relationship or life status"}>
        {items.map((it) => (
          <button key={it.id} aria-pressed={ready && design.themeId === it.id} onClick={it.pick} className="group w-28 shrink-0 text-left sm:w-36">
            <span className="block aspect-[16/10] overflow-hidden rounded-xl ring-white ring-offset-2 ring-offset-black/60 transition-shadow group-aria-pressed:ring-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.src.replace(".webp", "-sm.webp")} alt="" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 group-hover:scale-106" style={{ objectPosition: `${it.focus[0] * 100}% ${it.focus[1] * 100}%` }} />
            </span>
            <span className="mt-2 block truncate text-sm font-medium text-white/80 group-hover:text-white group-aria-pressed:font-semibold group-aria-pressed:text-white">{it.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
