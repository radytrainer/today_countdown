"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Dices, Maximize2, WandSparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { getCategory } from "@/designs/categories";
import { THEMES, themeOf } from "@/designs/registry";
import { randomize } from "@/lib/design";
import { welcomeEnglish, welcomeKhmer } from "@/lib/extras";
import { TARGET_YEAR, formatClock, getDayTime, localTimeZone } from "@/lib/time";
import { useDraft, usePrefs } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { openLive } from "./Live";
import { useReady } from "./Providers";
import { useNow } from "./useNow";
import { CategoryChips } from "./ui";

function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-block w-[0.62em] overflow-hidden text-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={d} className="inline-block" initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}>{d}</motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Full-bleed scenery from the chosen status, with the year and the clock set straight on the photo. */
export function Hero() {
  const router = useRouter();
  const now = useNow();
  const ready = useReady();
  const hour12 = usePrefs((s) => s.hour12);
  const { design, setCategory, replace } = useDraft();
  const date = new Date(now);
  const t = getDayTime(date);
  const ny = t.newYear;
  const on = now > 0 && ready;
  // Once the new year is here, the clock shows what is left of today
  const left = ny.arrived ? t : ny;
  const category = getCategory(design.category);
  const theme = themeOf(design);
  // Classic themes have no photo, so the status lends its own
  const scene = theme.scene ?? THEMES.find((x) => x.scene && x.category === design.category)!.scene!;
  const headline = theme.words?.headline ?? category.headline;
  const pct = Math.floor(t.progress * 100);
  const units: [string, string][] = [...(ny.days || !on ? [[on ? String(ny.days) : "--", "Days"] as [string, string]] : []), [on ? left.hh : "--", "Hours"], [on ? left.mm : "--", "Minutes"], [on ? left.ss : "--", "Seconds"]];

  return (
    <section className="relative isolate overflow-hidden bg-[#120d17] text-white">
      <AnimatePresence initial={false}>
        {ready && (
          <motion.picture key={scene.src} className="absolute inset-0 -z-10" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: "easeOut" }}>
            <source media="(max-width: 700px)" srcSet={scene.src.replace(".webp", "-sm.webp")} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={scene.src} alt="" className="size-full object-cover" style={{ objectPosition: `${scene.focus[0] * 100}% ${scene.focus[1] * 100}%` }} />
          </motion.picture>
        )}
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(10_6_16/0.92),rgb(10_6_16/0.5)_45%,rgb(10_6_16/0.38))] lg:bg-[linear-gradient(to_top,rgb(10_6_16/0.88),transparent_55%),linear-gradient(to_right,rgb(10_6_16/0.72),rgb(10_6_16/0.28)_62%,transparent)]" />

      <div className="page grid gap-x-16 gap-y-8 pt-7 pb-8 lg:min-h-[calc(100dvh-4.1rem)] lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:content-between lg:pt-10 lg:pb-9">
        <div className="flex min-w-0 flex-col">
          <p className="min-h-6 text-[15px] font-medium sm:text-base">
            {on && <>{t.weekday}, {t.dateLong}, <span className="tabular-nums">{formatClock(date, hour12)}</span> <span className="block text-sm opacity-85 sm:ml-1 sm:inline">{localTimeZone().replace(/_/g, " ")}</span></>}
          </p>
          <h1 className="mt-4 font-display font-extrabold tracking-[-0.055em]">
            <span className="sr-only">Today is in </span>
            <span className="-ml-[0.04em] block text-[clamp(6.4rem,31vw,15.5rem)] leading-[0.78]">{on ? t.year : TARGET_YEAR - 1}</span>
          </h1>
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2 key={headline} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className="mt-5 text-[clamp(1.5rem,3.2vw,2.5rem)] leading-tight font-semibold">
              {on && ny.arrived ? <><span lang="km" className="block leading-[1.7]" style={{ fontFamily: "Moul", fontWeight: 400 }}>{welcomeKhmer(t.year)}</span>{welcomeEnglish(t.year)}</> : headline}
            </motion.h2>
          </AnimatePresence>

          <div role="timer" aria-label={on ? ny.arrived ? `${t.hours} hours and ${t.minutes} minutes left in today` : `${ny.days} days, ${ny.hours} hours and ${ny.minutes} minutes until ${TARGET_YEAR}` : "Countdown"} className="mt-6 grid max-w-3xl auto-cols-fr grid-flow-col gap-3 sm:gap-6">
            {units.map(([n, label]) => (
              <div key={label} className="border-t-2 border-white/45 pt-3" aria-hidden>
                <span className={`flex font-display leading-none font-bold tracking-tight ${units.length > 3 ? "text-[clamp(2.2rem,10.5vw,5.5rem)]" : "text-[clamp(3.2rem,15vw,7rem)]"}`}>{[...n].map((d, k) => <Digit key={k} d={d} />)}</span>
                <span className="mt-1.5 block text-[15px] font-medium sm:text-base">{label}</span>
              </div>
            ))}
          </div>
          {on && <p className="mt-3 text-[15px] font-medium sm:text-base">{ny.arrived ? "left in today" : `until ${TARGET_YEAR}`}</p>}
          <div className="mt-6 max-w-3xl">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-label="How much of today has passed" aria-valuenow={on ? pct : 0} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-white transition-[width] duration-1000 ease-linear" style={{ width: on ? `${t.progress * 100}%` : 0 }} />
            </div>
            <p className="mt-2 min-h-6 text-[15px] tabular-nums">{on && `${pct}% of today has passed, ${t.hh}:${t.mm}:${t.ss} left`}</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="btn min-h-12 bg-white px-6 text-base text-[#1d1322] hover:bg-white/90 max-sm:w-full" onClick={() => openLive(router)}><Maximize2 className="size-5" />Open live countdown</button>
            <button className="btn min-h-12 border border-white/45 bg-black/15 px-3 text-[15px] backdrop-blur-md hover:bg-white/15 max-sm:grow sm:px-6 sm:text-base" onClick={() => router.push("/studio")}><WandSparkles className="size-5 max-sm:hidden" />Create my countdown</button>
            <button className="btn min-h-12 border border-white/45 bg-black/15 px-3 text-[15px] backdrop-blur-md hover:bg-white/15 max-sm:grow sm:px-6 sm:text-base" onClick={() => replace(randomize(design))}><Dices className="size-5 max-sm:hidden" />Surprise me</button>
          </div>
        </div>
        <button className="group mx-auto w-[min(72vw,20rem)] self-center max-lg:order-3 lg:w-full" onClick={() => router.push("/studio")} aria-label="Open this design in the studio">
          <DesignCanvas design={design} live label={`Your ${category.label} countdown`} className="rounded-[1.4rem] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/25 transition-transform duration-500 group-hover:-translate-y-2" />
        </button>
        <div className="-mx-4 min-w-0 sm:-mx-6 lg:col-span-2 lg:mx-0">
          <h2 className="mb-3 px-4 text-lg font-semibold sm:px-6 lg:px-0">Who are you taking into {TARGET_YEAR}?</h2>
          <CategoryChips value={design.category} onChange={(c) => c && setCategory(c)} className="hero-chips px-4 py-1 sm:px-6 lg:px-0" />
        </div>
      </div>
    </section>
  );
}
