import { alpha, digits, para, shadow, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, namesOf, shade, yearOf } from "./kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand } from "./photo";

const standFor = (H: number): Stand => (H < 1150 ? { at: 0.45, keep: 0.94, above: 0.4 } : H < 1400 ? { at: 0.45, keep: 0.76, above: 0.38 } : { at: 0.45, keep: 0.64, above: 0.46 });

/** Two people hand in hand in a green wood, set like a wedding invitation. */
export const couple2027: ThemeDef = {
  id: "2027-couple", collection: "2027", category: "couple",
  name: "Hand in Hand",
  description: "Two people, one path through the trees, and type as quiet as an invitation.",
  tags: ["forest", "green", "holding hands", "romantic", "elegant", "wedding"],
  scene: { src: "/scenes/pair/forest.webp", focus: [0.45, 0.6] },
  words: { headline: "Into the new year, together", message: "Same hand, new path. Do not let go." },
  palette: { bg: "#0B2412", bg2: "#2E6B3A", ink: "#FBF8EE", accent: "#F2D9A2", accent2: "#07180C" },
  fonts: { display: { family: "EB Garamond", weight: 500, style: "italic" }, body: { family: "Jost", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.45);
    stand(c, a, standFor(a.H), "#0C2E14", a.p.accent2);
    shade(c, a, "top", 0.45, a.p.accent2, 0.75);
    shade(c, a, "bottom", 0.5, a.p.accent2, 0.98);
  },
  draw(c, a) {
    const { p, display, body, time } = a, solo = a.hasPortrait;
    text(c, time.dateLong, solo ? 0 : 500, 30, { font: body, size: 34, color: p.accent, align: solo ? "left" : "center" });
    shadow(c, 30, alpha(p.accent2, 0.7), 0, 2, () => {
      // With a portrait in the corner the headline moves to its left, clear of the couple below
      const h = para(c, solo ? headlineOf(a) : namesOf(a) || headlineOf(a), solo ? 0 : 500, 74, { font: display, size: solo ? 106 : 128, color: p.ink, width: solo ? 750 : 960, lines: 2, align: solo ? "left" : "center", lh: 1 });
      if (!solo && namesOf(a)) para(c, headlineOf(a), 500, 74 + h + 14, { font: display, size: 62, color: p.ink, width: 960, lines: 2, align: "center", lh: 1.05 });
      if (a.beside || a.H > 1500) digits(c, yearOf(a), 500, h + 270, { font: { ...body, weight: 200 }, size: 200, color: p.accent, ls: 0.1 });
    });
    closing(c, a, { align: "center", num: { ...body, weight: 300 }, numSize: 150 });
  },
};
