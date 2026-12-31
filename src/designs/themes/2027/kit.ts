import { type Ctx, type FontSpec, alpha, fillBox, lin, text } from "@/lib/draw/core";
import type { ThemeArgs } from "../../types";

/** Countdown units. Days disappear on the last day, so 31 December reads as pure clock. */
export function units({ time }: ThemeArgs): [value: string, label: string][] {
  // Once the new year is here, the clock shows what is left of today
  const n = time.newYear.arrived ? { ...time, days: 0 } : time.newYear;
  const clock: [string, string][] = [[n.hh, "hours"], [n.mm, "minutes"], [n.ss, "seconds"]];
  return n.days > 0 ? [[String(n.days), n.days === 1 ? "day" : "days"], ...clock] : clock;
}
/** The year on the calendar: the old one until midnight, then the new one. */
export const yearOf = (a: ThemeArgs, plus = 0) => String(a.time.year + plus);
export const headlineOf = (a: ThemeArgs) => (a.time.newYear.arrived ? "Happy New Year" : a.text.headline);
export const namesOf = (a: ThemeArgs, join = " & ") => [a.text.nameA, a.text.nameB].filter(Boolean).join(join);
/** Position on the visible photo, 0 at its top and 1 at its bottom. */
export const onPhoto = (a: ThemeArgs, f: number) => a.bleed.y + a.bleed.h * f;

/** Darkens (or tints) the photo towards the top or bottom so type always has contrast. */
export function shade(c: Ctx, { bleed: b, beside }: ThemeArgs, from: "top" | "bottom", size: number, color: string, strength: number) {
  if (beside) return; // the photo stands beside the words and is darkened there already
  const h = b.h * size;
  const y0 = from === "top" ? b.y : b.y + b.h;
  const y1 = from === "top" ? b.y + h : b.y + b.h - h;
  fillBox(c, { x: b.x, y: Math.min(y0, y1), w: b.w, h }, lin(c, 0, y0, 0, y1, [[0, alpha(color, strength)], [0.45, alpha(color, strength * 0.62)], [1, alpha(color, 0)]]));
}
export function small(c: Ctx, str: string, x: number, y: number, font: FontSpec, color: string, align: CanvasTextAlign = "left", size = 32, max = 460) {
  text(c, str, x, y, { font, size, color, align, max });
}
