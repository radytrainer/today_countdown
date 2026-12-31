"use client";
import { ArrowRight, WandSparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { CATEGORIES, getCategory } from "@/designs/categories";
import { CAMBODIA } from "@/designs/themes/cambodia";
import { type AnyDef, type DesignKind, REGISTRY, THEMES } from "@/designs/registry";
import { type Design, createDesign, designTitle } from "@/lib/design";
import { FEATURES, KINDS } from "@/lib/features";
import { getDayTime } from "@/lib/time";
import { useDraft, useLibrary } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { kindView, sampleFor, subtitleOf } from "./Gallery";
import { useReady } from "./Providers";
import { useNow } from "./useNow";

/** Provinces have a row of their own. */
const MOODS = THEMES.filter((t) => !t.place);
/** From one of today's themes to the next. Shares no factor with their number, or the same one would come up twice. */
const STEP = [8, 7, 9, 11, 13].find((n) => { let [a, b] = [n, MOODS.length]; while (b) [a, b] = [b, a % b]; return a === 1; }) ?? 1;
const railBase = "rail -mx-4 mt-6 px-4 pb-8 sm:-mx-6 sm:gap-5 sm:px-6";
const railClass = `${railBase} lg:-mx-10 lg:scroll-px-10 lg:px-10`;
const lift = "shadow-card transition-transform duration-300 group-hover:-translate-y-1.5";

function Heading({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.1] font-bold tracking-tight">{title}</h2>
      {href && <Link href={href} className="flex min-h-11 shrink-0 items-center gap-1 font-semibold text-accent">{link}<ArrowRight className="size-4" /></Link>}
    </div>
  );
}

function Card({ design, view, title, note, onClick, round, className = "" }: { design: Design; view?: (typeof kindView)[DesignKind]; title: string; note: string; onClick: () => void; round?: boolean; className?: string }) {
  return (
    <li className={`shrink-0 snap-start ${className}`}>
      <button className="group block w-full text-left" onClick={onClick}>
        <DesignCanvas design={design} {...view} label="" className={`${lift} ${round ? "rounded-full" : "rounded-2xl"}`} />
        <span className="mt-3 block truncate font-bold">{title}</span>
        <span className="block truncate text-sm text-muted">{note}</span>
      </button>
    </li>
  );
}

/** The chosen design as it really looks on a monitor, a phone and in a post. */
function Screens({ action }: { action: ReactNode }) {
  const design = useDraft((s) => s.design);
  const ready = useReady();
  return (
    <section className="grid items-center gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-16 lg:py-28">
      <div>
        <h2 className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.05] font-bold tracking-tight">One countdown, every screen</h2>
        <p className="mt-4 max-w-[44ch] text-lg text-muted">Open it on your phone, the office monitor or the projector at the party. Add your names, a photo or a logo, then save it as a picture to post.</p>
        {action}
      </div>
      <div className="relative pr-[9%] pb-[13%] pl-[5%]">
        {ready && <>
          <DesignCanvas design={design} ratio={0.5625} live label="Your countdown on a monitor" className="rounded-xl shadow-card ring-[5px] ring-[#17111c] sm:rounded-2xl sm:ring-8" />
          <DesignCanvas design={design} live label="Your countdown as a post" className="!absolute bottom-0 left-0 w-[25%] rounded-lg shadow-card ring-4 ring-bg sm:rounded-xl" />
          <DesignCanvas design={design} ratio={2.05} live label="Your countdown on a phone" className="!absolute right-0 bottom-0 w-[21%] rounded-[clamp(0.8rem,2vw,1.7rem)] shadow-card ring-4 ring-[#17111c] sm:ring-[6px]" />
        </>}
      </div>
    </section>
  );
}

export function HomeSections() {
  const router = useRouter();
  const ready = useReady();
  const now = useNow();
  const { replace, update } = useDraft();
  const items = useLibrary((s) => s.items);
  const day = now ? getDayTime(new Date(now)).dayOfYear : 0;
  // A new mix every day, from different moods
  const featured: [DesignKind, AnyDef][] = Array.from({ length: 9 }, (_, i) => {
    const kind = KINDS[i % KINDS.length];
    return [kind, kind === "theme" ? MOODS[(day + i * (KINDS.length > 1 ? 1 : STEP)) % (KINDS.length > 1 ? 10 : MOODS.length)] : REGISTRY[kind][(day * 3 + i * 7) % 10]];
  });
  const mood = CATEGORIES[day % 10];
  const quote = mood.quotes[Math.floor(day / 10) % mood.quotes.length];
  /** Opens the studio on this design. Words and photos the user already added stay. */
  const start = (kind: DesignKind, def: AnyDef) => {
    update((d) => ({
      ...(!def.place && { category: def.category }),
      ...(kind === "theme" ? { themeId: def.id, view: "" } : kind === "frame" ? { frameId: def.id } : { profileId: def.id }),
      colors: { ...d.colors, [kind]: {} },
    }));
    router.push(`/studio?panel=${kind}`);
  };

  return (
    <div className="page">
      <Screens action={<Link href="/studio" className="btn-primary mt-7 min-h-12 px-6 text-base"><WandSparkles className="size-5" />Make it yours</Link>} />

      <section>
        <Heading title="Count down from your province" href="/themes?edition=cambodia" link="All 25" />
        <ul className={`${railBase} lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0`}>
          {ready && Array.from({ length: 5 }, (_, i) => CAMBODIA[(day * 5 + i) % CAMBODIA.length]).map((def) => (
            <Card key={def.id} design={sampleFor("theme", def)} view={kindView.theme} title={def.name} note={def.place ?? ""} onClick={() => start("theme", def)} className="w-52 sm:w-60 lg:w-auto" />
          ))}
        </ul>
        {KINDS.length > 1 && (
          <div className="-mt-2 flex flex-wrap gap-2">
            {FEATURES.frames && <Link href="/frames?edition=cambodia" className="btn-quiet">Province frames</Link>}
            {FEATURES.profiles && <Link href="/profiles?edition=cambodia" className="btn-quiet">Province profile pictures</Link>}
          </div>
        )}
      </section>

      <section className="pt-10 lg:pt-16">
        <Heading title="Or start from a feeling" href="/themes" link="All themes" />
        <ul className={`${railClass} items-end`}>
          {ready && featured.map(([kind, def]) => (
            <Card key={def.id} design={sampleFor(kind, def)} view={kindView[kind]} round={kind === "profile"} title={def.name} note={subtitleOf(def)} onClick={() => start(kind, def)} className="w-40 sm:w-52" />
          ))}
        </ul>
      </section>

      {ready && items.length > 0 && (
        <section className="pt-10 lg:pt-16">
          <Heading title="Recently created" href="/saved" link="See all" />
          <ul className={railClass}>
            {items.slice(0, 8).map((d) => (
              <Card key={d.id} design={d} title={designTitle(d)} note={getCategory(d.category).label} onClick={() => { replace(d); router.push("/studio"); }} className="w-40 sm:w-52" />
            ))}
          </ul>
        </section>
      )}

      <section className="my-12 grid gap-8 rounded-[1.75rem] bg-accent-soft p-7 sm:p-12 lg:my-20 lg:grid-cols-[1fr_auto] lg:items-end lg:p-16">
        <div>
          <h2 className="font-sans text-base font-semibold text-accent">Quote of the day</h2>
          <blockquote className="mt-3 min-h-20 max-w-[22ch] font-display text-[clamp(1.9rem,4.8vw,3.75rem)] leading-[1.08] font-bold tracking-tight text-balance">{day ? quote : ""}</blockquote>
        </div>
        <button className="btn-primary min-h-12 justify-self-start px-6 text-base" onClick={() => { replace({ ...createDesign(mood.id), text: { message: quote } }); router.push("/studio?panel=text"); }}>Put this on a countdown</button>
      </section>
    </div>
  );
}
