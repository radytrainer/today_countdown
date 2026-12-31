"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Design } from "@/lib/design";
import { QUOTE_SECONDS, quotesFor, showsQuotes, shuffleQuotes } from "@/lib/quotes";
import { subscribeNow } from "./useNow";

/** The quote on the live countdown right now, or null while the message of the design has its turn. */
export function useQuote(design: Design, paused: boolean) {
  const [quote, setQuote] = useState<string | null>(null);
  const queue = useRef<string[]>([]);
  const shown = useRef<string | null>(null);
  const left = useRef(QUOTE_SECONDS);
  const latest = useRef(design);
  useEffect(() => { latest.current = design; }, [design]);
  const on = showsQuotes(design), own = !!design.text.message?.trim();

  const next = useCallback(() => {
    if (!queue.current.length) queue.current = shuffleQuotes(quotesFor(latest.current, new Date()), shown.current);
    left.current = QUOTE_SECONDS;
    shown.current = queue.current.shift() ?? null;
    setQuote(shown.current);
  }, []);

  useEffect(() => {
    queue.current = [];
    left.current = QUOTE_SECONDS;
    // Words people typed themselves open the show, and return after every quote
    if (on && !own) next(); else setQuote(null);
  }, [on, own, design.themeId, next]);

  useEffect(() => {
    if (!on || paused) return;
    let mine = own;
    // On the tick of the clock, so a fade is over before the next second is painted
    return subscribeNow(() => {
      if (--left.current > 0) return;
      if (own && !mine) { left.current = QUOTE_SECONDS; setQuote(null); } else next();
      mine = !mine;
    });
  }, [on, own, paused, next]);

  /** What is on screen, for sharing exactly that. */
  const seen = useMemo(() => (quote ? { ...design, text: { ...design.text, message: quote } } : design), [design, quote]);
  return { quote, next, seen };
}

/** Turns the quotes on or off. */
export function QuoteSwitch({ design, update, dark = false, className = "" }: { design: Design; update: (p: Partial<Design>) => void; dark?: boolean; className?: string }) {
  const on = showsQuotes(design);
  const flip = () => {
    if (on) return update({ quotes: false });
    const { message, ...text } = design.text;
    update({ quotes: true, text: message ? { ...text, message } : text });
  };
  return (
    <button type="button" role="switch" aria-checked={on} onClick={flip} className={`flex min-h-12 items-center justify-between gap-4 text-left text-[15px] font-semibold ${className}`}>
      <span>Quotes on the live countdown</span>
      <span aria-hidden className={`flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${on ? "bg-accent" : dark ? "bg-white/30" : "bg-line"}`}><span className={`size-6 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} /></span>
    </button>
  );
}
