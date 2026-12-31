import { alpha, digits, para, shadow } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, shade, yearOf } from "./kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, topLine } from "./photo";

const standFor = (H: number): Stand => (H < 1150 ? { at: 0.5, keep: 0.9, above: 0 } : H < 1400 ? { at: 0.58, keep: 0.72, above: 0.4 } : { at: 0.62, keep: 0.62, above: 0.25 });

/** One person under one umbrella, walking on. Mostly empty space, on purpose. */
export const brokenHeart2027: ThemeDef = {
  id: "2027-broken-heart", collection: "2027", category: "broken-heart",
  name: "After the Rain",
  description: "A quiet lake, one umbrella and a lot of room to breathe.",
  tags: ["rain", "umbrella", "healing", "calm", "minimal"],
  scene: { src: "/scenes/love/umbrella.webp", focus: [0.66, 0.6] },
  words: { headline: "Keep walking. It clears.", message: "You got through every single day of this one." },
  palette: { bg: "#18242A", bg2: "#6F8A90", ink: "#F6FAF9", accent: "#BFE0DF", accent2: "#0D1518" },
  fonts: { display: { family: "Jost", weight: 200 }, body: { family: "Jost", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.62);
    stand(c, a, standFor(a.H), "#7C9499", "#2B352F");
    shade(c, a, "top", 0.5, a.p.bg, 0.72);
    shade(c, a, "bottom", 0.4, a.p.accent2, 0.97);
  },
  draw(c, a) {
    const { p, display, time } = a, top = a.hasPortrait ? 250 : 84, low = !a.beside && a.H < 1150;
    topLine(c, a, time.dateLong);
    shadow(c, 30, alpha(p.bg, 0.55), 0, 2, () => {
      digits(c, yearOf(a), -14, top + 160, { font: display, size: 470, max: 1030, color: p.ink, align: "left" });
      if (!low) para(c, headlineOf(a), 0, top + 356, { font: { ...display, weight: 300 }, size: 70, color: p.ink, width: 900, lines: 2, lh: 1.1 });
    });
    closing(c, a, { num: { ...display, weight: 300 }, numSize: 150, head: low ? { ...display, weight: 400 } : undefined, headSize: 62 });
  },
};
