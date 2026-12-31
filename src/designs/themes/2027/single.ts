import { alpha, digits, lin, shadow } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { shade, yearOf } from "./kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, topLine } from "./photo";

const standFor = (H: number): Stand => (H < 1150 ? { at: 0.7, keep: 0.86, above: 0.8 } : H < 1400 ? { at: 0.72, keep: 0.72, above: 0.72 } : { at: 0.72, keep: 0.62, above: 0.45 });

/** One person at the edge of the land, the last sun of the year in front of them and the year in the sky above. */
export const single2027: ThemeDef = {
  id: "2027-single", collection: "2027", category: "single",
  name: "Own Horizon",
  description: "One person on the cliff, the whole sea ahead and the year in the sky above.",
  tags: ["sunset", "sea", "cliff", "freedom", "gold", "nature"],
  scene: { src: "/scenes/single/cliff.webp", focus: [0.72, 0.4] },
  words: { headline: "All of this is mine", message: "One sunset left, and nobody to hurry for." },
  palette: { bg: "#23180F", bg2: "#C98F3E", ink: "#FFF9EC", accent: "#FFD37A", accent2: "#120C08" },
  fonts: { display: { family: "Space Grotesk", weight: 700 }, body: { family: "Space Grotesk", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.72, 0.4);
    stand(c, a, standFor(a.H), "#A9793C", a.p.accent2);
    shade(c, a, "top", 0.5, a.p.bg, 0.72);
  },
  draw(c, a) {
    const { H, p, display, time } = a;
    topLine(c, a, time.dateLong);
    // Beside a portrait the year is narrower, so that it never covers the person on the cliff
    const solo = a.hasPortrait, y = solo ? 200 : 236;
    shadow(c, 40, alpha(p.bg, 0.45), 0, 6, () => digits(c, yearOf(a), solo ? 375 : 500, y, { font: display, size: 440, max: solo ? 750 : 1020, color: lin(c, 0, y - 150, 0, y + 160, [[0, p.ink], [1, p.accent]]) }));
    shade(c, a, "bottom", H < 1150 ? 0.62 : 0.5, p.accent2, 0.96);
    closing(c, a, { numSize: 156, head: display, headSize: 80 });
  },
};
