import { alpha, fill, fillBox, lin, mix, stroke } from "@/lib/draw/core";
import { circle, glow } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, MOUL, around, palm, ripples, sign } from "./kit";

const WORD = "នៅលីវ";
/** A lone sugar palm in the rice fields, with the whole sun to itself. */
export const singleProfile: ProfileDef = {
  id: "profile-single",
  category: "single",
  name: "Lone Palm",
  description: "One sugar palm, one huge sun, nobody in the way. Your photo becomes the sun.",
  tags: ["khmer", "sugar palm", "sunset", "rice field"],
  palette: { bg: "#2a0f3a", bg2: "#f2603c", ink: "#fff3d6", accent: "#ffc93f", accent2: "#1b0726" },
  fonts: { display: { family: "Syne", weight: 800 }, body: { family: "Syne", weight: 600 } },
  extraFont: { spec: MOUL, sample: WORD },
  draw(c, { p, body, text: t, photo }) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 700, [[0, p.bg], [0.55, mix(p.bg, p.bg2, 0.65)], [1, p.bg2]]));
    glow(c, 500, 380, 640, p.accent, 0.55);
    const mine = photo(() => circle(c, 500, 372, 292), around(500, 372, 292));
    if (mine) stroke(c, p.accent, 14, () => circle(c, 500, 372, 292));
    else {
      fill(c, lin(c, 0, 80, 0, 680, [[0, mix(p.accent, "#ffffff", 0.45)], [0.6, p.accent], [1, p.bg2]]), () => circle(c, 500, 380, 304));
      // Thin evening clouds across the disc
      ([[330, 452, 230], [640, 500, 300], [430, 556, 360]] as const).forEach(([x, y, w]) => fill(c, alpha(p.bg2, 0.75), () => c.ellipse(x, y, w / 2, 8, 0, 0, 7)));
    }
    // Far tree line, then flooded paddies catching the light
    fill(c, mix(p.bg, p.bg2, 0.3), () => { c.moveTo(0, 660); for (let x = 0; x <= 1000; x += 25) c.lineTo(x, 640 + Math.sin(x / 47) * 9 + Math.sin(x / 17) * 6); c.lineTo(1000, 1000); c.lineTo(0, 1000); });
    fillBox(c, { x: 0, y: 662, w: 1000, h: 338 }, lin(c, 0, 662, 0, 1000, [[0, mix(p.bg2, p.accent, 0.4)], [0.22, mix(p.bg2, p.bg, 0.55)], [0.5, p.accent2]]));
    ripples(c, 500, 674, 770, 330, 560, p.accent, 0.85);
    stroke(c, alpha(p.accent2, 0.75), 7, () => { for (let i = -5; i <= 5; i++) { c.moveTo(500 + i * 74, 662); c.quadraticCurveTo(500 + i * 130, 740, 500 + i * 300, 860); } c.moveTo(0, 716); c.quadraticCurveTo(500, 700, 1000, 716); });
    palm(c, mine ? 806 : 500, 726, mine ? 470 : 600, p.accent2, mine ? 0 : -1.5);
    stroke(c, p.accent2, 6, () => ([[250, 250, 22], [306, 222, 16], [214, 300, 14]] as const).forEach(([x, y, s]) => { c.moveTo(x - s, y - s * 0.3); c.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y - s * 0.3); }));
    sign(c, WORD, t.caption, { font: MOUL, body, color: p.ink, sub: p.accent, halo: p.accent2 });
  },
};
