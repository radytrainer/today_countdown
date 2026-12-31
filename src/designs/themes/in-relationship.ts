import { alpha, digits, para, shadow } from "@/lib/draw/core";
import type { ThemeDef } from "../types";
import { headlineOf, shade, yearOf } from "./2027/kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, topLine } from "./2027/photo";

const standFor = (H: number): Stand => (H < 1150 ? { at: 0.23, keep: 0.88, above: 0.75 } : H < 1400 ? { at: 0.23, keep: 0.72, above: 0.8 } : { at: 0.23, keep: 0.62, above: 0.8 });

/** Two people on a swing in the sea, with the sky above left open for the words. */
export const inRelationshipTheme: ThemeDef = {
  id: "theme-in-relationship",
  category: "in-relationship",
  name: "Swing Over the Sea",
  description: "A swing in the sea, two people and the last light on the water.",
  tags: ["couple", "sea", "swing", "sunset", "blue", "travel"],
  scene: { src: "/scenes/love/swing.webp", focus: [0.15, 0.5] },
  words: { headline: "Wherever you are, I am in", message: "Same person, brand new year. I would pick you again." },
  palette: { bg: "#0C2430", bg2: "#2E7D99", ink: "#FFFBF4", accent: "#FFCFA6", accent2: "#07151C" },
  fonts: { display: { family: "Italiana" }, body: { family: "Jost", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.25, 0.5, true);
    stand(c, a, standFor(a.H), "#24687F", a.p.accent2);
    shade(c, a, "top", 0.4, a.p.bg, 0.55);
    shade(c, a, "bottom", 0.4, a.p.accent2, 0.96);
  },
  draw(c, a) {
    const { p, display, time } = a, top = a.hasPortrait ? 236 : 70;
    topLine(c, a, time.dateLong);
    shadow(c, 30, alpha(p.bg, 0.6), 0, 3, () => {
      const h = para(c, headlineOf(a), 0, top, { font: display, size: 88, color: p.ink, width: 960, lines: 2, lh: 1.02 });
      if (a.beside || a.H > 1500) digits(c, yearOf(a), 0, top + h + 110, { font: { ...a.body, weight: 200 }, size: 230, color: p.accent, align: "left" });
    });
    closing(c, a, { num: { ...a.body, weight: 300 }, numSize: 150 });
  },
};
