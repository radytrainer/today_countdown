import { type Ctx, alpha, at, fill, fillBox, mix, rad, radial, rng, shadow, stroke, text } from "@/lib/draw/core";
import { circle, heart, petal, poly } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, MOUL, around, khmerIn } from "./kit";

const WORD = "មានម្ចាស់ហើយ";
/** Hol silk diamonds, woven in gold. */
function silk(c: Ctx, color: string) {
  for (let y = 0, j = 0; y <= 1040; y += 52, j++) for (let x = (j % 2) * 52; x <= 1040; x += 104) {
    stroke(c, alpha(color, 0.34), 4, () => poly(c, [[x, y - 44], [x + 44, y], [x, y + 44], [x - 44, y]]));
    fill(c, alpha(color, 0.42), () => poly(c, [[x, y - 17], [x + 17, y], [x, y + 17], [x - 17, y]]));
  }
}
/** Spoken for: a jasmine garland tied with the red thread of a Khmer wedding blessing. */
export const inRelationshipProfile: ProfileDef = {
  id: "profile-in-relationship",
  category: "in-relationship",
  name: "Red Thread",
  description: "A jasmine garland on golden silk, tied with the red thread used to bless a couple.",
  tags: ["khmer", "jasmine", "silk", "wedding thread", "initials"],
  palette: { bg: "#7a1450", bg2: "#32062a", ink: "#fffaf0", accent: "#f0bb4a", accent2: "#e3172f" },
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 500 } },
  extraFont: { spec: MOUL, sample: WORD },
  draw(c, { p, display, body, text: t, a, b, photo }) {
    fillBox(c, ALL, radial(c, 500, 460, 80, 640, [[0, mix(p.bg, p.accent2, 0.25)], [0.6, p.bg], [1, p.bg2]]));
    silk(c, p.accent);
    shadow(c, 50, alpha(p.bg2, 0.9), 0, 10, () => fill(c, p.bg2, () => circle(c, 500, 448, 320)));
    if (!photo(() => circle(c, 500, 448, 300), around(500, 448, 300))) {
      fill(c, radial(c, 500, 448, 20, 310, [[0, p.bg], [1, p.bg2]]), () => circle(c, 500, 448, 300));
      const o = { font: display, size: 300, color: p.accent, align: "center" as const, baseline: "mid" as const, max: 220 };
      text(c, a, 372, 430, o);
      text(c, b, 628, 430, o);
      // Thread looping from one letter to the other
      c.lineCap = "round";
      stroke(c, p.accent2, 11, () => { c.moveTo(250, 560); c.bezierCurveTo(380, 660, 470, 600, 500, 540); c.bezierCurveTo(530, 600, 620, 660, 750, 560); });
      fill(c, p.accent2, () => heart(c, 500, 520, 92));
    }
    // Garland: two staggered rows of jasmine buds, then open flowers
    const r = rng(14);
    for (const [q, n, off] of [[366, 64, 2], [344, 62, 0], [320, 58, 3]] as const) for (let i = 0; i < n; i++) {
      const d = (i * 360) / n + off;
      at(c, 500 + Math.cos(rad(d)) * q, 448 + Math.sin(rad(d)) * q, d + 90 + (i % 2 ? 28 : -28), () => shadow(c, 8, alpha(p.bg2, 0.7), 0, 3, () => { fill(c, "#a9cf86", () => c.ellipse(0, 6, 9, 16, 0, 0, 7)); fill(c, i % 3 ? "#ffffff" : "#f3efdc", () => petal(c, 46, 23)); }));
    }
    for (let i = 0; i < 12; i++) {
      const d = i * 30 + 15;
      if (d > 60 && d < 120) continue;
      at(c, 500 + Math.cos(rad(d)) * 340, 448 + Math.sin(rad(d)) * 340, r() * 60, () => shadow(c, 14, alpha(p.bg2, 0.8), 0, 4, () => {
        if (i % 3 === 0) { for (let k = 0; k < 10; k++) at(c, 0, 0, k * 36, () => fill(c, mix(p.accent, "#ff8a1f", 0.5), () => petal(c, 46, 20))); for (let k = 0; k < 8; k++) at(c, 0, 0, k * 45, () => fill(c, p.accent, () => petal(c, 30, 15))); }
        else { for (let k = 0; k < 6; k++) at(c, 0, 0, k * 60, () => fill(c, "#ffffff", () => petal(c, 44, 24))); fill(c, p.accent, () => circle(c, 0, 0, 9)); }
      }));
    }
    // Thread wound round the garland and tied in a bow
    c.lineCap = "round";
    for (const d of [200, 340]) for (const k of [-3.4, 0, 3.4]) stroke(c, p.accent2, 7, () => { c.moveTo(500 + Math.cos(rad(d + k)) * 298, 448 + Math.sin(rad(d + k)) * 298); c.lineTo(500 + Math.cos(rad(d + k + 3)) * 384, 448 + Math.sin(rad(d + k + 3)) * 384); });
    const bow = () => { for (const s of [-1, 1]) { c.moveTo(500, 772); c.bezierCurveTo(500 + s * 70, 680, 500 + s * 190, 690, 500 + s * 176, 756); c.bezierCurveTo(500 + s * 166, 812, 500 + s * 70, 806, 500, 772); } };
    shadow(c, 16, alpha(p.bg2, 0.9), 0, 6, () => { stroke(c, mix(p.accent2, "#000000", 0.35), 24, bow); });
    stroke(c, p.accent2, 16, bow);
    stroke(c, alpha("#ffffff", 0.45), 4, bow);
    fill(c, p.accent2, () => circle(c, 500, 772, 23));
    // Silk ribbon with the words
    const y = 868;
    fill(c, mix(p.accent, "#5a3000", 0.4), () => { poly(c, [[120, y - 28], [230, y - 28], [230, y + 78], [120, y + 78], [150, y + 25]]); poly(c, [[880, y - 28], [770, y - 28], [770, y + 78], [880, y + 78], [850, y + 25]]); });
    shadow(c, 20, alpha(p.bg2, 0.8), 0, 6, () => fillBox(c, { x: 190, y: y - 52, w: 620, h: 112 }, p.accent));
    fillBox(c, { x: 190, y: y - 44, w: 620, h: 4 }, p.bg);
    fillBox(c, { x: 190, y: y + 48, w: 620, h: 4 }, p.bg);
    khmerIn(c, WORD, 500, y + 4, 560, 82, MOUL, p.bg2);
    text(c, t.caption, 500, 966, { font: body, size: 42, color: p.ink, align: "center", max: 230 });
  },
};
