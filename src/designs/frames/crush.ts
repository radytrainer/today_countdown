import { type Ctx, alpha, fill, fillBox, lin, rng } from "@/lib/draw/core";
import { butterfly, circle, flower, glow } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

const IN = 128;

/** Cloud outline: bumps of varying size around a rectangle. */
function bumps(H: number): [number, number, number][] {
  const r = rng(5);
  const list: [number, number, number][] = [];
  const nx = 6, ny = Math.round(H / 150);
  for (let i = 0; i <= nx; i++) { const x = IN + ((1000 - IN * 2) * i) / nx; list.push([x, IN, r.range(68, 90)], [x, H - IN, r.range(68, 90)]); }
  for (let i = 1; i < ny; i++) { const y = IN + ((H - IN * 2) * i) / ny; list.push([IN, y, r.range(66, 90)], [1000 - IN, y, r.range(66, 90)]); }
  return list;
}
const cloudPath = (c: Ctx, H: number, grow = 0) => {
  c.rect(IN, IN, 1000 - IN * 2, H - IN * 2);
  bumps(H).forEach(([x, y, r]) => circle(c, x, y, r + grow));
};

/** A daydream cloud, visited by butterflies. */
export const crushFrame: FrameDef = {
  id: "frame-crush",
  category: "crush",
  name: "Butterfly Cloud",
  description: "A soft cloud opening in a pastel sky, with butterflies landing on the edge.",
  tags: ["butterflies", "cloud", "pastel", "flowers"],
  palette: { bg: "#CDB9FF", bg2: "#FFC9DE", ink: "#4B2E83", accent: "#FF6FA5", accent2: "#5CC8F2" },
  fonts: { display: { family: "Caveat", weight: 700 }, body: { family: "Caveat", weight: 600 } },
  window: (H) => ({
    path: (c) => cloudPath(c, H),
    bleed: { x: 36, y: 36, w: 928, h: H - 72 },
    safe: { x: 124, y: 124, w: 752, h: H - 248 },
  }),
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, lin(c, 0, 0, 1000, H, [[0, p.bg], [0.5, p.bg2], [1, "#FFF0C9"]]));
    glow(c, 900, 100, 420, "#ffffff", 0.6);
    glow(c, 80, H - 120, 420, "#ffffff", 0.6);
    fill(c, alpha("#ffffff", 0.45), () => cloudPath(c, H, 30));
    fill(c, "#ffffff", () => cloudPath(c, H, 14));
  },
  front(c, { H, p }) {
    const petals = [p.accent, "#ffffff", p.accent2, "#FFD45E"];
    const r = rng(29);
    ([[92, H - 88, 62], [178, H - 52, 42], [54, H - 184, 40], [906, 84, 56], [822, 48, 36], [952, 176, 36], [940, H - 70, 38], [60, 66, 34]] as const).forEach(([x, y, s], i) => {
      flower(c, x, y, s, petals[i % 4], i % 4 === 3 ? p.accent : "#FFC02E", 5 + (i % 2), r.range(0, 70));
    });
    butterfly(c, 116, 236, 128, -24, p.accent, "#FFB3D1", p.ink);
    butterfly(c, 880, H - 200, 156, 22, p.accent2, "#B9E8FF", p.ink);
    butterfly(c, 772, H - 66, 74, -18, "#FFD45E", "#FFE9A8", p.ink);
    butterfly(c, 214, 70, 70, 30, "#9C7BFF", "#D2C2FF", p.ink);
  },
};
