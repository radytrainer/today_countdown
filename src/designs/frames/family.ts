import { type Ctx, type Pt, alpha, at, fill, fillBox, mix, rng, shadow, stroke, text } from "@/lib/draw/core";
import { circle, heart, leaf, poly, speckle } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

function torn(x: number, y: number, w: number, h: number, seed: number, rough = 7): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = [];
  const edge = (n: number, fn: (t: number, j: number) => Pt) => { for (let i = 0; i < n; i++) pts.push(fn(i / n, r.range(-rough, rough))); };
  edge(46, (t, j) => [x + w * t, y + j]);
  edge(60, (t, j) => [x + w + j, y + h * t]);
  edge(46, (t, j) => [x + w * (1 - t), y + h + j]);
  edge(60, (t, j) => [x + j, y + h * (1 - t)]);
  return pts;
}
const drop = (c: Ctx, fn: () => void) => shadow(c, 16, "rgba(60,35,15,.4)", 2, 7, fn);

function tape(c: Ctx, x: number, y: number, w: number, deg: number, color: string, dots: string) {
  at(c, x, y, deg, () => {
    c.globalAlpha = 0.9;
    const z: Pt[] = [];
    for (let i = 0; i <= 6; i++) z.push([-w / 2 + (i % 2 ? 7 : 0), -26 + (i * 52) / 6]);
    for (let i = 6; i >= 0; i--) z.push([w / 2 - (i % 2 ? 7 : 0), -26 + (i * 52) / 6]);
    fill(c, color, () => poly(c, z));
    for (let i = -w / 2 + 24; i < w / 2 - 10; i += 28) fill(c, dots, () => circle(c, i, 0, 6));
  });
}
function button(c: Ctx, x: number, y: number, r: number, color: string) {
  drop(c, () => fill(c, color, () => circle(c, x, y, r)));
  stroke(c, mix(color, "#000000", 0.25), 3, () => circle(c, x, y, r * 0.74));
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fill(c, mix(color, "#000000", 0.55), () => circle(c, x + a * r * 0.22, y + b * r * 0.22, r * 0.1));
}

/** A page from the family album: torn paper, gingham, tape and buttons. */
export const familyFrame: FrameDef = {
  id: "frame-family",
  category: "family",
  name: "Album Page",
  description: "Torn paper, gingham, washi tape and spare buttons on kraft card.",
  tags: ["scrapbook", "memories", "warm", "craft"],
  palette: { bg: "#C79B6D", bg2: "#FFFAEE", ink: "#5B3420", accent: "#D9533B", accent2: "#4E8C84" },
  fonts: { display: { family: "Fraunces", weight: 700 }, body: { family: "Caveat", weight: 700 } },
  window: (H) => {
    const b = { x: 128, y: 122, w: 744, h: H - 286 };
    return { path: (c) => c.rect(b.x, b.y, b.w, b.h), bleed: b, safe: { x: b.x + 26, y: b.y + 26, w: b.w - 52, h: b.h - 52 }, rotate: -1.2 };
  },
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, p.bg);
    speckle(c, { x: 0, y: 0, w: 1000, h: H }, 1500, 2, "#4b2a10", 0.3, 5);
    // Gingham cloth
    at(c, 760, H - 210, 9, () => {
      drop(c, () => fill(c, "#ffffff", () => c.rect(-250, -210, 500, 400)));
      for (let i = 0; i < 10; i += 2) { fillBox(c, { x: -250 + i * 50, y: -210, w: 50, h: 400 }, alpha(p.accent, 0.42)); if (i < 8) fillBox(c, { x: -250, y: -210 + i * 50, w: 500, h: 50 }, alpha(p.accent, 0.42)); }
    });
    // Ledger paper
    at(c, 240, 230, -8, () => {
      drop(c, () => fill(c, mix(p.bg2, p.accent2, 0.22), () => poly(c, torn(-215, -200, 430, 520, 9))));
      for (let i = 0; i < 14; i++) fillBox(c, { x: -205, y: -170 + i * 34, w: 410, h: 2 }, alpha(p.accent2, 0.5));
    });
    at(c, 500, H / 2, -1.2, () => drop(c, () => fill(c, p.bg2, () => poly(c, torn(-416, -H / 2 + 76, 832, H - 158, 33)))));
  },
  front(c, { H, p, body, time, text: t }) {
    at(c, 500, H / 2, -1.2, () => {
      c.setLineDash([16, 11]);
      stroke(c, p.accent, 4, () => c.rect(-394, -H / 2 + 98, 788, H - 202));
      c.setLineDash([]);
      text(c, `${t.nameA ? `${t.nameA}, ` : ""}${time.month} ${time.day}, ${time.year}`, -366, H / 2 - 122, { font: body, size: 54, color: p.ink, baseline: "mid", max: 560 });
    });
    tape(c, 152, 104, 230, -34, p.accent2, alpha("#ffffff", 0.75));
    tape(c, 858, 92, 220, 28, "#F0B94A", alpha(p.accent, 0.8));
    button(c, 884, H - 122, 40, p.accent);
    button(c, 808, H - 78, 29, p.accent2);
    button(c, 922, H - 50, 23, "#F0B94A");
    at(c, 60, H - 60, 28, () => {
      stroke(c, "#54703F", 5, () => { c.moveTo(0, 0); c.lineTo(0, -210); });
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) at(c, 0, -30 - i * 32, s * 52, () => fill(c, mix("#5E8048", "#C9B458", i / 8), () => leaf(c, 58 - i * 4, 14)));
    });
    drop(c, () => fill(c, p.accent, () => heart(c, 930, 250, 74)));
    stroke(c, alpha("#ffffff", 0.7), 3, () => { c.setLineDash([7, 6]); heart(c, 930, 250, 56); });
    c.setLineDash([]);
  },
};
