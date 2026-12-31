import { alpha, at, fill, fillBox, lin, mix, shadow, stroke, text } from "@/lib/draw/core";
import { circle, heart, petal, rr } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, KOULEN, around, inside, khmerIn, krama } from "./kit";

const WORD = "លួចស្រលាញ់";
/** Too shy to say it: only the eyes show over the krama. */
export const crushProfile: ProfileDef = {
  id: "profile-crush",
  category: "crush",
  name: "Behind the Krama",
  description: "A blushing face hiding behind a red krama. Add your photo and the scarf wraps you too.",
  tags: ["khmer", "krama", "cute", "character", "shy"],
  palette: { bg: "#ffc83d", bg2: "#ff9a3c", ink: "#2b1420", accent: "#d81f3a", accent2: "#fff7ec" },
  fonts: { display: { family: "Fredoka", weight: 600 }, body: { family: "Fredoka", weight: 600 } },
  extraFont: { spec: KOULEN, sample: WORD },
  draw(c, { p, body, text: t, photo }) {
    fillBox(c, ALL, p.bg);
    for (let i = 0; i < 24; i++) at(c, 500, 430, i * 15, () => fill(c, alpha(p.bg2, i % 2 ? 0.75 : 0), () => { c.moveTo(0, 0); c.lineTo(-94, -900); c.lineTo(94, -900); c.closePath(); }));
    const skin = "#e8a877";
    if (photo(() => circle(c, 500, 420, 344), around(500, 420, 344), { view: { x: 180, y: 90, w: 640, h: 500 } })) stroke(c, p.accent2, 16, () => circle(c, 500, 420, 344));
    else {
      // Hair with a rumduol tucked in
      fill(c, p.ink, () => { circle(c, 500, 392, 322); circle(c, 610, 100, 96); c.rect(180, 392, 640, 330); });
      stroke(c, p.accent, 20, () => { c.moveTo(538, 152); c.quadraticCurveTo(606, 196, 676, 160); });
      fill(c, skin, () => { c.ellipse(500, 470, 262, 268, 0, 0, 7); });
      fill(c, skin, () => { circle(c, 236, 500, 46); circle(c, 764, 500, 46); });
      fill(c, p.ink, () => { c.moveTo(232, 440); c.bezierCurveTo(240, 180, 560, 130, 700, 260); c.bezierCurveTo(772, 330, 768, 400, 768, 440); c.bezierCurveTo(720, 390, 690, 340, 650, 290); c.bezierCurveTo(560, 372, 380, 384, 300, 356); c.quadraticCurveTo(250, 390, 232, 440); });
      for (const x of [382, 618]) {
        fill(c, "#ffffff", () => c.ellipse(x, 484, 62, 68, 0, 0, 7));
        fill(c, p.ink, () => circle(c, x + 20, 478, 43));
        fill(c, "#ffffff", () => { circle(c, x + 34, 460, 15); circle(c, x + 6, 496, 8); });
        c.lineCap = "round";
        stroke(c, p.ink, 13, () => { c.moveTo(x - 66, 462); c.quadraticCurveTo(x, 392, x + 66, 456); });
        stroke(c, p.ink, 12, () => { c.moveTo(x - 40, 388); c.quadraticCurveTo(x, 364, x + 42, 382); });
        fill(c, alpha("#ff3d5e", 0.5), () => c.ellipse(x + (x < 500 ? -58 : 58), 580, 62, 34, 0, 0, 7));
      }
      for (let i = 0; i < 6; i++) at(c, 262, 302, i * 60, () => { fill(c, "#fff1b8", () => petal(c, 62, 34)); stroke(c, p.bg2, 3, () => petal(c, 62, 34)); });
      fill(c, p.bg2, () => circle(c, 262, 302, 19));
    }
    // The scarf, pulled up to the nose
    const scarf = () => { c.moveTo(-10, 706); c.bezierCurveTo(170, 690, 250, 602, 330, 598); c.bezierCurveTo(430, 594, 560, 594, 680, 598); c.bezierCurveTo(760, 604, 840, 690, 1010, 706); c.lineTo(1010, 1010); c.lineTo(-10, 1010); c.closePath(); };
    shadow(c, 40, alpha(p.ink, 0.65), 0, -6, () => fill(c, p.accent, scarf));
    inside(c, scarf, () => {
      at(c, 500, 800, -7, () => krama(c, { x: -640, y: -330, w: 1280, h: 700 }, p.accent, p.accent2, 34));
      // Folds
      ([[330, 598, 60, 800], [400, 598, 250, 900], [640, 598, 780, 900], [690, 600, 940, 800]] as const).forEach(([x0, y0, x1, y1]) => {
        stroke(c, alpha(p.ink, 0.22), 26, () => { c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + 60, x1, y1); });
        stroke(c, alpha("#ffffff", 0.3), 8, () => { c.moveTo(x0 + 18, y0); c.quadraticCurveTo((x0 + x1) / 2 + 20, y0 + 60, x1 + 20, y1); });
      });
      fillBox(c, { x: 0, y: 590, w: 1000, h: 420 }, lin(c, 0, 590, 0, 1000, [[0, alpha(p.ink, 0)], [1, alpha(p.ink, 0.35)]]));
    });
    // Sewn-on label
    at(c, 500, 796, -3, () => {
      shadow(c, 20, alpha(p.ink, 0.5), 0, 7, () => fill(c, p.accent2, () => rr(c, -292, -102, 584, 204, 30)));
      c.setLineDash([16, 11]);
      stroke(c, p.accent, 5, () => rr(c, -276, -86, 552, 172, 20));
      c.setLineDash([]);
      khmerIn(c, WORD, 0, -26, 500, 104, KOULEN, p.accent);
      text(c, t.caption, 0, 66, { font: body, size: 46, color: p.ink, align: "center", max: 470 });
    });
    ([[142, 372, 74, -18], [874, 330, 92, 16], [812, 170, 52, -10], [172, 210, 46, 12]] as const).forEach(([x, y, s, deg]) => at(c, x, y, deg, () => { fill(c, mix(p.accent, "#ffffff", 0.1), () => heart(c, 0, 0, s)); stroke(c, p.accent2, 7, () => heart(c, 0, 0, s)); }));
  },
};
