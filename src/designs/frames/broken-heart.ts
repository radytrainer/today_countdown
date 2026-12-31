import { type Pt, alpha, fill, fillBox, lin, mix, rng, stroke } from "@/lib/draw/core";
import { poly } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

/** Jagged hole punched through a pane of glass. */
function hole(H: number): Pt[] {
  const r = rng(41);
  const pts: Pt[] = [];
  const side = (n: number, fn: (t: number, d: number) => Pt) => { for (let i = 0; i < n; i++) pts.push(fn((i + r.range(0.1, 0.75)) / n, i % 2 ? r.range(96, 122) : r.range(50, 78))); };
  const v = Math.round(H / 260);
  side(4, (t, d) => [90 + t * 820, d]);
  side(v, (t, d) => [1000 - d, 90 + t * (H - 180)]);
  side(4, (t, d) => [910 - t * 820, H - d]);
  side(v, (t, d) => [d, H - 90 - t * (H - 180)]);
  return pts;
}

export const brokenHeartFrame: FrameDef = {
  id: "frame-broken-heart",
  category: "broken-heart",
  name: "Shattered Pane",
  description: "The view through broken glass, with splinters catching red light.",
  tags: ["glass", "cracked", "dark", "dramatic"],
  palette: { bg: "#10151C", bg2: "#8FA9BD", ink: "#EAF6FF", accent: "#D81E3C", accent2: "#37566E" },
  fonts: { display: { family: "Syne", weight: 800 }, body: { family: "Syne", weight: 600 } },
  window: (H) => ({
    path: (c) => poly(c, hole(H)),
    bleed: { x: 40, y: 40, w: 920, h: H - 80 },
    safe: { x: 146, y: 146, w: 708, h: H - 292 },
  }),
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, p.bg);
    const pts = hole(H);
    const r = rng(17);
    const out = ([x, y]: Pt, k: number): Pt => [500 + (x - 500) * k, H / 2 + (y - H / 2) * k];
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      const o1 = out(a, 1.5);
      const o2 = out(b, 1.5);
      const mid = out([lerpPt(a[0], b[0], r()), lerpPt(a[1], b[1], r())], r.range(1.06, 1.12));
      const tri: Pt[][] = [[a, b, mid], [a, mid, o1], [b, o2, mid], [mid, o1, o2]];
      tri.forEach((t) => {
        const warm = r() > 0.8;
        const base = mix(p.accent2, warm ? p.accent : p.bg2, r.range(0, warm ? 0.7 : 0.85));
        fill(c, lin(c, t[0][0], t[0][1], t[2][0], t[2][1], [[0, alpha(base, r.range(0.5, 1))], [1, alpha(mix(base, p.bg, 0.6), 0.9)]]), () => poly(c, t));
        stroke(c, alpha(p.ink, r.range(0.35, 0.9)), r.range(1.5, 3.5), () => poly(c, t));
      });
    });
  },
  front(c, { H, p }) {
    const pts = hole(H);
    const r = rng(23);
    c.lineJoin = "miter";
    stroke(c, alpha(p.bg, 0.55), 16, () => poly(c, pts));
    stroke(c, p.ink, 4, () => poly(c, pts));
    // Hairline cracks still creeping inwards
    pts.forEach(([x, y]) => {
      const len = r.range(0.05, 0.15);
      let px = x, py = y;
      stroke(c, alpha(p.ink, 0.6), 2, () => {
        c.moveTo(px, py);
        for (let i = 0; i < 3; i++) { px += ((500 - x) * len) / 3 + r.range(-12, 12); py += ((H / 2 - y) * len) / 3 + r.range(-12, 12); c.lineTo(px, py); }
      });
    });
  },
};
const lerpPt = (a: number, b: number, t: number) => a + (b - a) * (0.3 + t * 0.4);
