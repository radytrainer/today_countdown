import { type Pt, alpha, at, fill, fillBox, lin, mix, stroke } from "@/lib/draw/core";
import { type Ctx } from "@/lib/draw/core";
import { heart, rr } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

const INSET = 72;
const R = 90;

/** Point and outward normal at distance s along a rounded rectangle, starting at the top centre. */
function perimeter(H: number) {
  const w = 1000 - INSET * 2;
  const h = H - INSET * 2;
  const q = (Math.PI / 2) * R;
  const lengths = [w / 2 - R, q, h - 2 * R, q, w - 2 * R, q, h - 2 * R, q, w / 2 - R];
  const L = lengths.reduce((a, b) => a + b, 0);
  const x1 = INSET + w, y1 = INSET + h;
  const point = (raw: number): [Pt, Pt] => {
    let s = ((raw % L) + L) % L;
    let i = 0;
    while (i < 8 && s > lengths[i]) s -= lengths[i++];
    const arc = (cx: number, cy: number, a0: number): [Pt, Pt] => {
      const a = a0 + s / R;
      return [[cx + Math.cos(a) * R, cy + Math.sin(a) * R], [Math.cos(a), Math.sin(a)]];
    };
    switch (i) {
      case 0: return [[500 + s, INSET], [0, -1]];
      case 1: return arc(x1 - R, INSET + R, -Math.PI / 2);
      case 2: return [[x1, INSET + R + s], [1, 0]];
      case 3: return arc(x1 - R, y1 - R, 0);
      case 4: return [[x1 - R - s, y1], [0, 1]];
      case 5: return arc(INSET + R, y1 - R, Math.PI / 2);
      case 6: return [[INSET, y1 - R - s], [-1, 0]];
      case 7: return arc(INSET + R, INSET + R, Math.PI);
      default: return [[INSET + R + s, INSET], [0, -1]];
    }
  };
  return { L, point };
}

/** Two ribbons braided all the way round, meeting in linked hearts. */
export const coupleFrame: FrameDef = {
  id: "frame-couple",
  category: "couple",
  name: "Entwined",
  description: "Two ribbons braid around the whole edge and tie into linked hearts.",
  tags: ["hearts", "ribbon", "elegant"],
  palette: { bg: "#FFF3EE", bg2: "#F7D3CB", ink: "#7A1830", accent: "#C4284F", accent2: "#E7A15E" },
  fonts: { display: { family: "Cormorant Garamond", weight: 600 }, body: { family: "Cormorant Garamond", weight: 600 } },
  window: (H) => {
    const b = { x: 122, y: 122, w: 756, h: H - 244 };
    return { path: (c) => rr(c, b.x, b.y, b.w, b.h, 56), bleed: b, safe: { x: b.x + 34, y: b.y + 38, w: b.w - 68, h: b.h - 76 } };
  },
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, lin(c, 0, 0, 1000, H, [[0, p.bg], [1, p.bg2]]));
  },
  front(c, { H, p }) {
    const { L, point } = perimeter(H);
    const waves = Math.round(L / 150);
    const strand = (sign: number, s0: number, s1: number) => () => {
      const n = Math.ceil((s1 - s0) / 5);
      for (let i = 0; i <= n; i++) {
        const s = s0 + ((s1 - s0) * i) / n;
        const [[x, y], [nx, ny]] = point(s);
        const o = sign * 27 * Math.sin((s / L) * waves * Math.PI * 2);
        if (i) c.lineTo(x + nx * o, y + ny * o);
        else c.moveTo(x + nx * o, y + ny * o);
      }
    };
    const paint = (sign: number, col: string, s0: number, s1: number) => {
      c.lineCap = "butt";
      stroke(c, mix(p.bg, p.bg2, 0.5), 25, strand(sign, s0, s1));
      stroke(c, col, 15, strand(sign, s0, s1));
      stroke(c, alpha("#ffffff", 0.4), 3, strand(sign, s0, s1));
    };
    paint(1, p.accent, 0, L);
    paint(-1, p.accent2, 0, L);
    const half = L / waves / 2;
    for (let k = 0; k < waves * 2; k += 2) paint(1, p.accent, k * half - half * 0.42, k * half + half * 0.42);

    const linked = (c2: Ctx, y: number) => {
      fill(c2, mix(p.bg, p.bg2, 0.5), () => rr(c2, 380, y - 62, 240, 124, 62));
      const one = (x: number, deg: number, col: string) => at(c2, x, y, deg, () => { c2.lineJoin = "round"; stroke(c2, mix(p.bg, p.bg2, 0.5), 24, () => heart(c2, 0, 0, 108)); stroke(c2, col, 13, () => heart(c2, 0, 0, 108)); });
      one(466, -14, p.accent);
      one(534, 14, p.accent2);
      c2.save();
      c2.beginPath();
      c2.rect(470, y - 70, 60, 62);
      c2.clip();
      one(466, -14, p.accent);
      c2.restore();
    };
    linked(c, INSET);
    linked(c, H - INSET);
  },
};
