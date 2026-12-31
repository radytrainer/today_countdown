"use client";
import { ArrowRight, ImagePlus, Quote } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIES, getCategory } from "@/designs/categories";
import { CAMBODIA } from "@/designs/themes/cambodia";
import { type AnyDef, type DesignKind, REGISTRY, THEMES } from "@/designs/registry";
import { createDesign, designTitle } from "@/lib/design";
import { FEATURES, KINDS } from "@/lib/features";
import { getDayTime } from "@/lib/time";
import { useDraft, useLibrary } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { kindView, sampleFor, subtitleOf } from "./Gallery";
import { useReady } from "./Providers";
import { useNow } from "./useNow";

/** Provinces have a row of their own. */
const MOODS = THEMES.filter((t) => !t.place);
const railClass = "rail -mx-4 mt-5 px-4 pb-8 sm:-mx-6 sm:gap-5 sm:px-6 lg:-mx-10 lg:px-10";

export function HomeSections() {
  const router = useRouter();
  const ready = useReady();
  const now = useNow();
  const replace = useDraft((s) => s.replace);
  const items = useLibrary((s) => s.items);
  const day = now ? getDayTime(new Date(now)).dayOfYear : 0;
  // A new mix every day, from different moods
  const featured: [DesignKind, AnyDef][] = Array.from({ length: 9 }, (_, i) => {
    const kind = KINDS[i % KINDS.length];
    return [kind, kind === "theme" ? MOODS[(day + i * (KINDS.length > 1 ? 1 : 7)) % (KINDS.length > 1 ? 10 : MOODS.length)] : REGISTRY[kind][(day * 3 + i * 7) % 10]];
  });
  const mood = CATEGORIES[day % 10];
  const quote = mood.quotes[Math.floor(day / 10) % mood.quotes.length];

  return (
    <div className="page">
      <section className="pt-12 lg:pt-16">
        <h2 className="text-3xl font-bold tracking-tight">Featured today</h2>
        <ul className={`${railClass} items-end`}>
          {ready && featured.map(([kind, def]) => (
            <li key={def.id} className="w-40 shrink-0 snap-start sm:w-52">
              <Link href={`/${kind}s`} className="group block">
                <DesignCanvas design={sampleFor(kind, def)} {...kindView[kind]} label="" className={`shadow-card transition-transform duration-300 group-hover:-translate-y-1.5 ${kind === "profile" ? "rounded-full" : "rounded-2xl"}`} />
                <span className="mt-3 block truncate font-bold">{def.name}</span>
                <span className="block truncate text-sm text-muted">{subtitleOf(def)} {kind === "profile" ? "profile picture" : kind}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-3xl font-bold tracking-tight">Count down from your province</h2>
          <Link href="/themes?edition=cambodia" className="flex min-h-11 shrink-0 items-center gap-1 font-semibold text-accent">All 25<ArrowRight className="size-4" /></Link>
        </div>
        <ul className={railClass}>
          {ready && Array.from({ length: 8 }, (_, i) => CAMBODIA[(day * 8 + i) % CAMBODIA.length]).map((def) => (
            <li key={def.id} className="w-40 shrink-0 snap-start sm:w-52">
              <Link href="/themes?edition=cambodia" className="group block">
                <DesignCanvas design={sampleFor("theme", def)} {...kindView.theme} label="" className="rounded-2xl shadow-card transition-transform duration-300 group-hover:-translate-y-1.5" />
                <span className="mt-3 block truncate font-bold">{def.name}</span>
                <span className="block truncate text-sm text-muted">{def.place}</span>
              </Link>
            </li>
          ))}
        </ul>
        {KINDS.length > 1 && (
          <div className="-mt-2 flex flex-wrap gap-2">
            {FEATURES.frames && <Link href="/frames?edition=cambodia" className="btn-quiet">Province frames</Link>}
            {FEATURES.profiles && <Link href="/profiles?edition=cambodia" className="btn-quiet">Province profile pictures</Link>}
          </div>
        )}
      </section>

      <section className="pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-3xl font-bold tracking-tight">Recently created</h2>
          {items.length > 0 && <Link href="/saved" className="flex min-h-11 items-center gap-1 font-semibold text-accent">See all<ArrowRight className="size-4" /></Link>}
        </div>
        {ready && items.length > 0 ? (
          <ul className={railClass}>
            {items.slice(0, 8).map((d) => (
              <li key={d.id} className="w-40 shrink-0 snap-start sm:w-52">
                <button className="group block w-full text-left" onClick={() => { replace(d); router.push("/studio"); }}>
                  <DesignCanvas design={d} label="" className="rounded-2xl shadow-card transition-transform duration-300 group-hover:-translate-y-1.5" />
                  <span className="mt-3 block truncate font-bold">{designTitle(d)}</span>
                  <span className="block truncate text-sm text-muted">{getCategory(d.category).label}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 flex flex-col items-start gap-4 rounded-3xl bg-sunken p-6 sm:flex-row sm:items-center sm:p-8">
            <ImagePlus className="size-8 shrink-0 text-accent" aria-hidden />
            <p className="flex-1 text-lg">Nothing saved yet. Your designs will be kept here, on this device.</p>
            <Link href="/studio" className="btn-primary">Make the first one</Link>
          </div>
        )}
      </section>

      <section className="my-12 rounded-[2rem] bg-accent-soft p-7 sm:p-12 lg:my-16">
        <Quote className="size-9 fill-accent text-accent" aria-hidden />
        <h2 className="sr-only">Quote of the day</h2>
        <blockquote className="mt-4 min-h-20 max-w-[24ch] font-display text-[clamp(1.75rem,4.4vw,3.25rem)] leading-tight font-bold">{day ? quote : ""}</blockquote>
        <button className="btn-primary mt-7" onClick={() => { replace({ ...createDesign(mood.id), text: { message: quote } }); router.push("/studio?panel=text"); }}>Put this on a countdown</button>
      </section>
    </div>
  );
}
