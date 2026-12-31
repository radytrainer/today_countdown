import { type Ctx, type Pt, alpha, at, fill, fillBox, lin, mix, radial, stroke } from "@/lib/draw/core";
import { circle, poly } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

/** Rectangle with two-step corners. */
function stepped(c: Ctx, H: number, inset: number, step: number) {
  const a = inset, b = 1000 - inset, t = inset, d = H - inset, s = step;
  poly(c, [
    [a + 2 * s, t], [b - 2 * s, t], [b - 2 * s, t + s], [b - s, t + s], [b - s, t + 2 * s], [b, t + 2 * s],
    [b, d - 2 * s], [b - s, d - 2 * s], [b - s, d - s], [b - 2 * s, d - s], [b - 2 * s, d], [a + 2 * s, d],
    [a + 2 * s, d - s], [a + s, d - s], [a + s, d - 2 * s], [a, d - 2 * s], [a, t + 2 * s], [a + s, t + 2 * s], [a + s, t + s], [a + 2 * s, t + s],
  ] as Pt[]);
}

/** Gilded art-deco proscenium on onyx. */
export const inRelationshipFrame: FrameDef = {
  id: "frame-in-relationship",
  category: "in-relationship",
  name: "Gilded Hour",
  description: "Art-deco gold on onyx, with stepped corners and sunburst fans.",
  tags: ["gold", "art deco", "premium", "elegant"],
  palette: { bg: "#12100E", bg2: "#2B241B", ink: "#FFF6DF", accent: "#D9A94E", accent2: "#8C5F1E" },
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 500 } },
  window: (H) => ({
    path: (c) => stepped(c, H, 112, 28),
    bleed: { x: 112, y: 112, w: 776, h: H - 224 },
    safe: { x: 148, y: 156, w: 704, h: H - 312 },
  }),
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, radial(c, 500, H / 2, 200, H * 0.75, [[0, p.bg2], [1, p.bg]]));
  },
  front(c, { H, p }) {
    const gold = lin(c, 0, 0, 1000, H, [[0, mix(p.accent, p.ink, 0.6)], [0.22, p.accent], [0.42, p.accent2], [0.55, mix(p.accent, p.ink, 0.75)], [0.75, p.accent], [1, p.accent2]]);
    c.lineJoin = "miter";
    stroke(c, gold, 12, () => stepped(c, H, 106, 28));
    stroke(c, gold, 3, () => stepped(c, H, 88, 28));
    stroke(c, gold, 5, () => c.rect(24, 24, 952, H - 48));
    stroke(c, alpha(p.accent, 0.6), 2, () => c.rect(36, 36, 928, H - 72));
    // Quarter fans in the corners
    for (const [x, y, d] of [[36, 36, 0], [964, 36, 90], [964, H - 36, 180], [36, H - 36, 270]]) {
      at(c, x, y, d, () => {
        for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); stroke(c, p.accent, 3, () => { c.moveTo(Math.cos(a) * 24, Math.sin(a) * 24); c.lineTo(Math.cos(a) * 84, Math.sin(a) * 84); }); }
        for (const r of [24, 84, 93]) stroke(c, p.accent, r === 84 ? 5 : 3, () => c.arc(0, 0, r, 0, Math.PI / 2));
      });
    }
    // Sunbursts top and bottom
    for (const [y, d] of [[100, 0], [H - 100, 180]]) {
      at(c, 500, y, d, () => {
        fill(c, p.bg, () => { c.moveTo(-118, 6); c.arc(0, 6, 118, Math.PI, 0); });
        for (let i = 0; i <= 12; i++) {
          const a = Math.PI + (i / 12) * Math.PI;
          const r = i % 2 ? 78 : 106;
          fill(c, i % 2 ? p.accent2 : p.accent, () => poly(c, [[Math.cos(a - 0.05) * 30, Math.sin(a - 0.05) * 30], [Math.cos(a - 0.055) * r, Math.sin(a - 0.055) * r], [Math.cos(a) * (r + 10), Math.sin(a) * (r + 10)], [Math.cos(a + 0.055) * r, Math.sin(a + 0.055) * r], [Math.cos(a + 0.05) * 30, Math.sin(a + 0.05) * 30]]));
        }
        fill(c, gold, () => c.arc(0, 0, 26, Math.PI, 0));
        fillBox(c, { x: -130, y: 0, w: 260, h: 9 }, gold);
      });
    }
    // Side pendants
    for (const x of [62, 938]) for (let i = -3; i <= 3; i++) {
      const s = 15 - Math.abs(i) * 3;
      const y = H / 2 + i * 38;
      fill(c, gold, () => (i % 2 ? circle(c, x, y, s * 0.5) : poly(c, [[x, y - s * 1.3], [x + s, y], [x, y + s * 1.3], [x - s, y]])));
    }
  },
};
