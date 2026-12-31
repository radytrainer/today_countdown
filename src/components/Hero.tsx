"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Dices, Maximize2, Type, WandSparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { getCategory } from "@/designs/categories";
import { THEMES, themeOf } from "@/designs/registry";
import { PROVINCES } from "@/designs/themes/cambodia";
import { randomize } from "@/lib/design";
import { welcomeEnglish, welcomeKhmer } from "@/lib/extras";
import { TARGET_YEAR, formatClock, getDayTime, localTimeZone } from "@/lib/time";
import { useDraft, usePrefs } from "@/store";
import { openLive } from "./Live";
import { PlacePicker } from "./PlacePicker";
import { useReady } from "./Providers";
import { useNow } from "./useNow";
import { isPhone } from "./usePhone";

const MOUL = { fontFamily: "Moul", fontWeight: 400 };

function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-block w-[0.62em] overflow-hidden text-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={d} className="inline-block" initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}>{d}</motion.span>
      </AnimatePresence>
    </span>
  );
}

/** The clock and the day drawn as 24 hours. Kept apart so that only this part repaints every second. */
function Clock({ accent }: { accent: string }) {
  const now = useNow();
  const ready = useReady();
  const hour12 = usePrefs((s) => s.hour12);
  const date = new Date(now);
  const t = getDayTime(date);
  const ny = t.newYear;
  const on = now > 0 && ready;
  // Once the new year is here, the clock shows what is left of today
  const left = ny.arrived ? t : ny;
  const pct = Math.floor(t.progress * 100);
  const units: [string, string][] = [...(ny.days ? [[String(ny.days), "Days"] as [string, string]] : []), [on ? left.hh : "--", "Hours"], [on ? left.mm : "--", "Minutes"], [on ? left.ss : "--", "Seconds"]];
  return (
    <>
      <p className="min-h-5 text-sm font-medium text-white/80 sm:min-h-6 sm:text-base">
        {on && <>{t.weekday}, {t.dateLong}, <span className="tabular-nums">{formatClock(date, hour12)}</span> <span className="ml-1 max-sm:sr-only">{localTimeZone().replace(/_/g, " ")}</span></>}
      </p>
      <h1 className="mt-1.5 text-[clamp(1.6rem,3.2vw,2.75rem)] leading-tight font-bold tracking-tight sm:mt-3">
        {on && ny.arrived ? <><span lang="km" className="block leading-[1.7]" style={MOUL}>{welcomeKhmer(t.year)}</span>{welcomeEnglish(t.year)}</> : `${TARGET_YEAR} starts in`}
      </h1>
      <div role="timer" aria-label={on ? ny.arrived ? `${t.hours} hours and ${t.minutes} minutes left in today` : `${ny.days} days, ${ny.hours} hours and ${ny.minutes} minutes until ${TARGET_YEAR}` : "Countdown"} className="mt-3 flex gap-[clamp(0.75rem,3.4vw,2.75rem)] sm:mt-5">
        {units.map(([n, label]) => (
          <div key={label} aria-hidden>
            <span className={`-ml-[0.03em] flex font-display leading-[0.86] font-extrabold tracking-tight ${units.length > 3 ? "text-[clamp(2.4rem,14vw,7rem)] lg:text-[min(6.6vw,17vh,7rem)]" : "text-[clamp(4rem,21.5vw,10rem)] lg:text-[min(10.6vw,24vh,11rem)]"}`}>{[...n].map((d, k) => <Digit key={k} d={d} />)}</span>
            <span className="mt-2 block text-sm font-medium text-white/80 sm:mt-3 sm:text-base">{label}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 max-w-2xl sm:mt-8">
        <div className="flex h-4 items-end gap-[3px] sm:h-6 sm:gap-1" role="progressbar" aria-label="How much of today has passed" aria-valuenow={on ? pct : 0} aria-valuemin={0} aria-valuemax={100}>
          {Array.from({ length: 24 }, (_, h) => {
            const part = on ? Math.min(1, Math.max(0, t.progress * 24 - h)) : 0;
            return <span key={h} className={`relative flex-1 overflow-hidden rounded-[2px] bg-white/20 ${h % 6 ? "h-3/5" : "h-full"}`}><span className="absolute inset-y-0 left-0" style={{ width: `${part * 100}%`, background: accent }} /></span>;
          })}
        </div>
        <p className="mt-2 min-h-5 text-sm text-white/80 tabular-nums sm:text-base">{on && (ny.arrived ? `Time left in today. ${pct}% has passed.` : `${pct}% of the day has passed. ${ny.days ? "" : `It is the last one of ${t.year}.`}`)}</p>
      </div>
    </>
  );
}

/** The countdown, set beside the picture of the chosen place or mood. The section takes its colour from that theme. */
export function Hero() {
  const router = useRouter();
  const ready = useReady();
  const { design, replace } = useDraft();
  const category = getCategory(design.category);
  const theme = themeOf(design);
  const province = PROVINCES.find((p) => design.themeId === `cambodia-${p.id}`);
  // Classic themes have no photo, so the status lends its own
  const scene = theme.scene ?? THEMES.find((x) => x.scene && x.category === design.category)!.scene!;
  const headline = theme.words?.headline ?? category.headline;
  const { credit } = theme;
  // Any palette becomes a deep background and a light accent, so white text is always readable
  const accent = `oklch(from ${theme.palette.accent} 0.84 min(c, 0.16) h)`;

  return (
    <section className="relative isolate overflow-hidden bg-[#120d17] text-white transition-colors duration-1000" style={ready ? { backgroundColor: `oklch(from ${theme.palette.bg} 0.19 min(c, 0.055) h)` } : undefined}>
      <div className="hero-photo absolute inset-x-0 top-0 -z-10 h-[21rem] sm:h-[34rem] phone:h-[21rem]! lg:left-auto lg:h-full lg:w-[62%]">
        <AnimatePresence initial={false}>
          {ready && (
            <motion.picture key={scene.src} className="absolute inset-0" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>
              <source media="(max-width: 700px)" srcSet={scene.src.replace(".webp", "-sm.webp")} />
              {/* The small copy from the strip below shows until the large one has arrived */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={scene.src} alt="" className="size-full bg-cover object-cover" style={{ objectPosition: `${scene.focus[0] * 100}% ${scene.focus[1] * 100}%`, backgroundPosition: `${scene.focus[0] * 100}% ${scene.focus[1] * 100}%`, backgroundImage: `url("${scene.src.replace(".webp", "-sm.webp")}")` }} />
            </motion.picture>
          )}
        </AnimatePresence>
        <div className="hero-shade absolute inset-0" />
      </div>

      <div className="page grid pt-14 pb-6 sm:pt-64 phone:pt-6! lg:min-h-[calc(100dvh-4.1rem)] lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto] lg:gap-x-12 lg:pt-10 lg:pb-8">
        <div className="hero-caption flex min-h-28 min-w-0 flex-col justify-end pb-5 lg:order-2 lg:items-end lg:pb-10 lg:text-right">
          {ready && (
            <motion.div key={theme.id + design.view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
              {province
                ? <p lang="km" className="text-[clamp(1.9rem,4.4vw,4rem)] leading-[1.75]" style={MOUL}>{province.khmer}</p>
                : <p className="font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-tight font-bold tracking-tight">{theme.name}</p>}
              <p className="font-semibold sm:text-lg">{province ? `${theme.place}, ${province.name}` : category.label}</p>
              <h2 className="mt-0.5 text-base font-medium text-white/90 sm:text-xl">{headline}</h2>
              {credit && <p className="mt-1 text-xs text-white/85">Photo: {credit.url ? <a href={credit.url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{credit.by}{credit.license && `, ${credit.license}`}</a> : credit.by}</p>}
            </motion.div>
          )}
        </div>
        <div className="flex min-w-0 flex-col justify-center lg:order-1">
          <Clock accent={accent} />
          <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
            <button className="btn min-h-12 bg-white px-6 text-base text-[#1d1322] hover:bg-white/90 max-sm:w-full" onClick={() => openLive(router)}><Maximize2 className="size-5" />Open live countdown</button>
            <button className="btn min-h-12 bg-white/14 px-3 backdrop-blur-md hover:bg-white/22 max-sm:grow sm:px-6 sm:text-base" onClick={() => router.push(isPhone() ? "/studio?panel=text" : "/studio")}><WandSparkles className="size-5 phone:hidden" /><Type className="hidden size-5 phone:block" /><span className="phone:hidden">Make it yours</span><span className="hidden phone:inline">Change text</span></button>
            <button className="btn min-h-12 bg-white/14 px-3 backdrop-blur-md hover:bg-white/22 max-sm:grow sm:px-6 sm:text-base" onClick={() => replace(randomize(design))}><Dices className="size-5" />Surprise me</button>
          </div>
        </div>
        <PlacePicker className="mt-7 lg:order-3 lg:col-span-2 lg:mt-8" />
      </div>
    </section>
  );
}
