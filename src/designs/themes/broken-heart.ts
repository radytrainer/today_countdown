import { alpha, digits, para, shadow, text } from "@/lib/draw/core";
import type { ThemeDef } from "../types";
import { headlineOf, namesOf, shade, units, yearOf } from "./2027/kit";
import { type Stand, besidePhoto, cornerPortrait, stand, topLine } from "./2027/photo";

const STAND: Stand = { at: 0.5, keep: 0.4, above: 0.5 };

/** Rain on the glass and the city out of focus. The clock is the only sharp thing left. */
export const brokenHeartTheme: ThemeDef = {
  id: "theme-broken-heart",
  category: "broken-heart",
  name: "Rainy Window",
  description: "City lights through a wet window, and a clock that keeps going.",
  tags: ["rain", "night", "city", "blue", "healing"],
  scene: { src: "/scenes/love/window.webp", focus: [0.5, 0.5] },
  words: { headline: "This night ends too", message: "You only have to get through what is left of it." },
  palette: { bg: "#0B1424", bg2: "#33507E", ink: "#F3F7FF", accent: "#A9C8FF", accent2: "#060B16" },
  fonts: { display: { family: "Space Grotesk", weight: 700 }, body: { family: "Space Grotesk", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.6);
    stand(c, a, STAND, "#1B2A48", a.p.accent2);
    shade(c, a, "top", 0.55, a.p.bg, 0.62);
    shade(c, a, "bottom", 0.62, a.p.accent2, 0.95);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    topLine(c, a, `${time.weekday} ${time.day} ${time.month} ${yearOf(a)}`);
    let y = H;
    const foot = [a.hasPortrait ? namesOf(a) : "", t.milestone].filter(Boolean).join("  ·  ");
    if (foot) { text(c, foot, 0, y - 6, { font: body, size: 34, color: p.accent, max: 1000 }); y -= 54; }
    y -= para(c, t.message, 0, y, { font: body, size: 36, color: p.ink, width: 900, lines: 2, anchor: "bottom", lh: 1.28 }) + 16;
    y -= para(c, headlineOf(a), 0, y, { font: display, size: 72, color: p.ink, width: 960, lines: 2, anchor: "bottom", lh: 1.08 }) + 40;
    // One unit to a line, as tall as the room allows
    const list = units(a), top = a.hasPortrait ? 236 : 86, row = Math.min(330, (y - top) / list.length), size = row * 1.17;
    shadow(c, 40, alpha(p.accent2, 0.55), 0, 6, () => list.forEach(([n, l], i) => {
      const mid = y - row * (list.length - i - 0.5);
      const w = digits(c, n, -size * 0.04, mid, { font: display, size, color: i === list.length - 1 ? p.accent : p.ink, align: "left" });
      text(c, l, w + 22, mid + size * 0.355, { font: body, size: 38, color: p.ink });
    }));
  },
};
