import { alpha, at, fill, fillBox, lin, mix, radial, stroke } from "@/lib/draw/core";
import { circle, glow, petal, stars } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, MOUL, around, ripples, sign } from "./kit";

const WORD = "ស្រលាញ់ម្នាក់ឯង";
/** One candle set afloat at the Water Festival, under the rabbit in the moon. */
export const loveAloneProfile: ProfileDef = {
  id: "profile-love-alone",
  category: "love-alone",
  name: "Floating Candle",
  description: "One banana-leaf candle boat from the Water Festival, watched by the rabbit in the moon.",
  tags: ["khmer", "water festival", "candle", "moon", "quiet"],
  palette: { bg: "#1a2350", bg2: "#46508f", ink: "#f7f3e6", accent: "#ffb648", accent2: "#070a20" },
  fonts: { display: { family: "Italiana" }, body: { family: "EB Garamond", weight: 500, style: "italic" } },
  extraFont: { spec: MOUL, sample: WORD },
  draw(c, { p, body, text: t, photo }) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 640, [[0, p.accent2], [0.55, p.bg], [1, p.bg2]]));
    stars(c, { x: 0, y: 0, w: 1000, h: 520 }, 110, 21, p.ink);
    glow(c, 500, 318, 480, "#dfe6ff", 0.45);
    const mine = photo(() => circle(c, 500, 318, 252), around(500, 318, 252));
    if (mine) stroke(c, p.ink, 9, () => circle(c, 500, 318, 254));
    else {
      fill(c, radial(c, 430, 230, 20, 330, [[0, "#ffffff"], [0.7, p.ink], [1, mix(p.ink, p.bg2, 0.35)]]), () => circle(c, 500, 318, 252));
      // The moon rabbit of Khmer legend
      fill(c, alpha(p.bg2, 0.42), () => {
        c.ellipse(548, 330, 92, 66, -0.25, 0, 7);
        c.moveTo(482, 262); c.ellipse(438, 262, 46, 38, 0.2, 0, 7);
      });
      fill(c, alpha(p.bg2, 0.42), () => circle(c, 640, 330, 22));
      for (const [deg, len] of [[18, 118], [46, 112]] as const) at(c, 446, 240, deg, () => fill(c, alpha(p.bg2, 0.42), () => c.ellipse(0, -len / 2, 15, len / 2, 0, 0, 7)));
    }
    fillBox(c, { x: 0, y: 610, w: 1000, h: 390 }, lin(c, 0, 610, 0, 1000, [[0, mix(p.bg2, p.accent, 0.2)], [0.25, p.bg], [0.6, p.accent2]]));
    ripples(c, 500, 624, 780, 700, 520, p.ink, 0.3);
    ripples(c, 500, 700, 800, 260, 380, p.accent, 0.9);
    // Candle boat
    at(c, 500, 664, 0, () => {
      const flame = mine ? -152 : -236;
      stroke(c, "#8d5a3a", 5, () => { for (const x of [-64, -48, 52, 68]) { c.moveTo(x * 0.6, -50); c.lineTo(x, mine ? -150 : -216); } });
      fill(c, "#ff7b3d", () => { for (const x of [-64, -48, 52, 68]) circle(c, x, mine ? -150 : -216, 5); });
      fillBox(c, { x: -15, y: flame + 22, w: 30, h: -flame - 40 }, lin(c, -15, 0, 15, 0, [[0, "#fff6da"], [1, "#e9b860"]]));
      glow(c, 0, flame - 14, 230, p.accent, 0.95);
      fill(c, p.accent, () => { c.moveTo(0, flame - 74); c.bezierCurveTo(34, flame - 20, 24, flame + 24, 0, flame + 24); c.bezierCurveTo(-24, flame + 24, -34, flame - 20, 0, flame - 74); });
      fill(c, "#fffbe6", () => { c.moveTo(0, flame - 34); c.bezierCurveTo(16, flame - 4, 12, flame + 20, 0, flame + 20); c.bezierCurveTo(-12, flame + 20, -16, flame - 4, 0, flame - 34); });
      // Folded leaves, back row, flowers, front row
      for (let i = -6; i <= 6; i++) at(c, i * 22, 6, i * 9, () => fill(c, i % 2 ? "#2c7a4b" : "#3c9a5c", () => petal(c, 100, 27)));
      for (const [x, col] of [[-74, "#ffd54d"], [74, "#ffd54d"], [-38, "#ff7fa8"], [38, "#ff7fa8"], [0, "#ffd54d"]] as const) { for (let i = 0; i < 8; i++) at(c, x, -30, i * 45, () => fill(c, col, () => petal(c, 27, 14))); fill(c, "#e98422", () => circle(c, x, -30, 8)); }
      for (let i = -7; i <= 7; i++) at(c, i * 21, 38, i * 7, () => { fill(c, i % 2 ? "#4fb06a" : "#2f8650", () => petal(c, 66, 22)); stroke(c, alpha("#d9f5c4", 0.55), 2.5, () => { c.moveTo(0, -6); c.lineTo(0, -52); }); });
      fill(c, "#1d5a38", () => c.ellipse(0, 40, 164, 19, 0, 0, 7));
    });
    sign(c, WORD, t.caption, { font: MOUL, body, color: p.ink, sub: p.accent, halo: p.accent2, y: 834, h: 112, w: 620 });
  },
};
