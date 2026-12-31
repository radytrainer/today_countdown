import { alpha, digits, fill, fillBox, group, lin, para, stroke, text } from "@/lib/draw/core";
import { circle } from "@/lib/draw/shapes";
import type { ThemeDef } from "../../types";
import { headlineOf, shade, small, units, onPhoto, yearOf } from "./kit";

/** Hairline numerals across the Milky Way, partly hidden by the hill. */
export const longDistance2027: ThemeDef = {
  id: "2027-long-distance", collection: "2027", category: "long-distance",
  name: "Same Sky",
  description: "The Milky Way over a dark coast. Two places, one midnight at a time.",
  tags: ["stars", "milky way", "night", "travel"],
  scene: { src: "/scenes/milky.webp", front: "/scenes/milky-front.webp", focus: [0.22, 0.5] },
  words: { headline: "Look up with me", message: "Different midnights, the same stars, one new year to meet in." },
  palette: { bg: "#0B1A24", bg2: "#2C7D8C", ink: "#F3FBFA", accent: "#F2D9A0", accent2: "#0B0B0E" },
  fonts: { display: { family: "Jost", weight: 200 }, body: { family: "Jost", weight: 300 } },
  portrait: ({ H }) => ({ x: 150, y: H * 0.225, r: 138 }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg], [0.7, a.p.bg2], [1, a.p.accent2]]));
    a.scene();
    shade(c, a, "top", 0.3, a.p.bg, 0.55);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    // On tall phones the tree stands under the numerals, so both rows move up into open sky
    const tall = a.bleed.h / a.bleed.w > 1.6;
    const size = tall ? Math.min(540, (onPhoto(a, 0.4) - 30) / 1.5) : Math.min(540, H * 0.38);
    const top = tall ? 120 + size * 0.36 : H * 0.22;
    digits(c, yearOf(a).slice(0, 2), 1010, top, { font: display, size, color: p.ink, align: "right" });
    digits(c, yearOf(a).slice(2), 1010, top + size * 0.8, { font: display, size, color: p.ink, align: "right" });
    a.scene("front");
    shade(c, a, "bottom", 0.45, p.accent2, 0.92);

    // Two places on one line
    small(c, t.nameA, 0, 40, body, p.ink, "left", 42, 400);
    small(c, t.nameB, 1000, 40, body, p.ink, "right", 42, 400);
    if (t.nameA && t.nameB) {
      group(c, () => { c.setLineDash([3, 13]); c.lineCap = "round"; stroke(c, alpha(p.accent, 0.9), 4, () => { c.moveTo(24, 78); c.lineTo(976, 78); }); });
      for (const x of [6, 994]) fill(c, p.accent, () => circle(c, x, 78, 7));
      fill(c, p.ink, () => circle(c, 24 + 952 * time.progress, 78, 11));
    }

    const list = units(a);
    const y = H - (t.milestone ? 60 : 12);
    let x = 0;
    list.forEach(([n, l]) => {
      const w = digits(c, n, x, y - 82, { font: body, size: 134, color: p.ink, align: "left" });
      text(c, l, x + 4, y, { font: body, size: 32, color: p.accent });
      x += w + (list.length > 3 ? 52 : 84);
    });
    const h = para(c, t.message, 0, y - 178, { font: body, size: 37, color: p.ink, width: 700, lines: 3, anchor: "bottom", lh: 1.3 });
    para(c, headlineOf(a), 0, y - 178 - h - 10, { font: body, size: 74, color: p.ink, width: 970 - size * 0.9, lines: 2, lh: 1.08, anchor: "bottom" });
    small(c, t.milestone, 0, H, body, p.accent, "left", 32, 1000);
  },
};
