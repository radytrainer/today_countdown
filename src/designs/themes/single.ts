import { digits, para } from "@/lib/draw/core";
import type { ThemeDef } from "../types";
import { headlineOf, shade, yearOf } from "./2027/kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, topLine } from "./2027/photo";

const standFor = (H: number): Stand => (H < 1150 ? { at: 0.75, keep: 0.8, above: 0.55 } : H < 1400 ? { at: 0.78, keep: 0.66, above: 0.6 } : { at: 0.78, keep: 0.6, above: 0.62 });

/** Bright, quiet and full of air: dark type on fog, one blue jacket above a black beach. */
export const singleTheme: ThemeDef = {
  id: "theme-single",
  category: "single",
  name: "Above It All",
  description: "One blue jacket on a rock, a black beach far below and a sky with room for plans.",
  tags: ["minimal", "bright", "fog", "beach", "travel", "calm"],
  scene: { src: "/scenes/single/beach.webp", focus: [0.8, 0.5] },
  words: { headline: "Go where you want", message: "No plans to match, no one to wait for." },
  palette: { bg: "#E9EEF1", bg2: "#B9C7CE", ink: "#12222C", accent: "#0F6288", accent2: "#F1F4F6" },
  fonts: { display: { family: "Bodoni Moda", weight: 600 }, body: { family: "Jost", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.8);
    stand(c, a, standFor(a.H), "#F0F3F5", a.p.bg);
    // The beach disappears into fog, which is where the clock goes
    shade(c, a, "bottom", a.H < 1150 ? 0.56 : 0.46, a.p.bg, 1);
  },
  draw(c, a) {
    const { p, display, time } = a, top = a.hasPortrait ? 236 : 88;
    topLine(c, a, time.dateLong);
    digits(c, yearOf(a), -8, top + 128, { font: display, size: 380, max: 1010, color: p.ink, align: "left" });
    para(c, headlineOf(a), 0, top + 286, { font: { ...display, style: "italic" }, size: 70, color: p.accent, width: a.beside ? 1000 : 640, lines: 2, lh: 1.08 });
    closing(c, a, { numSize: 140 });
  },
};
