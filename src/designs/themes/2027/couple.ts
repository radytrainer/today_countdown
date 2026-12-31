import { alpha, digits, fillBox, lin, para, stroke, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, namesOf, onPhoto, shade, small, units, yearOf } from "./kit";

/** Centred, quiet and classical, with the clock floating on the water. */
export const couple2027: ThemeDef = {
  id: "2027-couple", collection: "2027", category: "couple",
  name: "Last Light",
  description: "The final sunset of the year over open water, set in soft italic.",
  tags: ["sunset", "ocean", "romantic", "elegant"],
  scene: { src: "/scenes/sunset.webp", focus: [0.5, 0.82] },
  words: { headline: "One more sunset, then ours", message: "Let us watch this year go down together." },
  palette: { bg: "#23234F", bg2: "#F08A4B", ink: "#FFF6EA", accent: "#FFD39A", accent2: "#170F2B" },
  fonts: { display: { family: "Cormorant Garamond", weight: 500, style: "italic" }, body: { family: "Cormorant Garamond", weight: 600 } },
  portrait: ({ H }) => (H < 1100 ? null : { x: 500, y: H * 0.575, r: Math.min(125, H * 0.075) }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg], [0.65, a.p.bg2], [1, a.p.accent2]]));
    a.scene();
    shade(c, a, "top", 0.62, a.p.accent2, 0.5);
    shade(c, a, "bottom", 0.42, a.p.accent2, 0.78);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    small(c, `${time.month} ${time.day}, ${time.year}`, 500, 34, body, p.ink, "center", 40);
    digits(c, yearOf(a), 500, H * 0.2, { font: display, size: Math.min(430, H * 0.35), color: p.ink, ls: 0.02 });
    para(c, headlineOf(a), 500, H * 0.455, { font: display, size: 88, color: p.ink, width: 860, lines: 2, align: "center", lh: 1.02, anchor: "middle" });

    const list = units(a);
    const mh = para(c, [t.message, t.milestone].filter(Boolean).join("\n"), 500, H, { font: body, size: 38, color: p.ink, width: 900, lines: t.milestone ? 3 : 2, align: "center", anchor: "bottom", lh: 1.15 });
    const y = Math.min(Math.max(onPhoto(a, 0.74), H * 0.68), H - mh - 250);
    const col = Math.min(270, 940 / list.length);
    const x0 = 500 - (col * (list.length - 1)) / 2;
    list.forEach(([n, l], i) => {
      const x = x0 + i * col;
      if (i) stroke(c, alpha(p.ink, 0.45), 2, () => { c.moveTo(x - col / 2, y - 54); c.lineTo(x - col / 2, y + 100); });
      digits(c, n, x, y - 14, { font: body, size: 168, color: p.ink, max: col - 40 });
      text(c, l, x, y + 116, { font: display, size: 42, color: p.accent, align: "center" });
    });
    text(c, namesOf(a), 500, H - mh - 26, { font: display, size: 70, color: p.accent, align: "center", max: 900 });
  },
};
