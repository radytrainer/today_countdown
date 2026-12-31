import { alpha, para, shadow } from "@/lib/draw/core";
import type { ThemeDef } from "../types";
import { headlineOf, shade, yearOf } from "./2027/kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, topLine } from "./2027/photo";

const standFor = (H: number): Stand => (H < 1150 ? { at: 0.48, keep: 0.9, above: 0 } : H < 1400 ? { at: 0.48, keep: 0.8, above: 0.12 } : { at: 0.48, keep: 0.66, above: 0.3 });

/** A first kiss against the light, set like the opening page of a magazine story. */
export const fallInLoveTheme: ThemeDef = {
  id: "theme-fall-in-love",
  category: "fall-in-love",
  name: "Golden Hour",
  description: "A kiss on the rocks with the last sun of the day right behind it.",
  tags: ["couple", "kiss", "sunset", "gold", "sea"],
  scene: { src: "/scenes/love/kiss.webp", focus: [0.48, 0.5] },
  words: { headline: "Falling for you", message: "The sun waited. So did I." },
  palette: { bg: "#2A2A28", bg2: "#8C8A7C", ink: "#FFFAEF", accent: "#FFD98C", accent2: "#14130C" },
  fonts: { display: { family: "Cormorant Garamond", weight: 700, style: "italic" }, body: { family: "Jost", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.48);
    stand(c, a, standFor(a.H), "#59605F", a.p.accent2);
    shade(c, a, "top", 0.46, a.p.bg, 0.66);
    shade(c, a, "bottom", 0.36, a.p.accent2, 0.97);
  },
  draw(c, a) {
    const { p, display, time } = a;
    topLine(c, a, `${time.weekday}, ${time.month} ${time.day}, ${yearOf(a)}`);
    shadow(c, 34, alpha(p.bg, 0.6), 0, 3, () => para(c, headlineOf(a), -4, a.hasPortrait ? 220 : 76, { font: display, size: 148, color: p.ink, width: 1000, lines: 2, lh: 0.92 }));
    closing(c, a, { num: { ...a.body, weight: 300 }, numSize: 142 });
  },
};
