import { type Ctx, type Pt, alpha, at, fill, fillBox, lin, mix, rng, stroke } from "@/lib/draw/core";
import { flower, glow, leaf, rose } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

const X0 = 118, X1 = 882, TOP = 76, FOOT = 132;
const RAD = (X1 - X0) / 2;
const RY = 300;

function arch(c: Ctx, H: number, grow = 0) {
  c.moveTo(X0 - grow, H - FOOT + grow);
  c.lineTo(X0 - grow, TOP + RY);
  c.ellipse(500, TOP + RY, RAD + grow, RY + grow, 0, Math.PI, 0);
  c.lineTo(X1 + grow, H - FOOT + grow);
  c.closePath();
}
/** Points up the left pillar, over the arch and down the right one. */
function along(H: number, n: number): [Pt, number][] {
  const side = H - FOOT - TOP - RY;
  const curve = Math.PI * Math.sqrt((RAD * RAD + RY * RY) / 2);
  const L = side * 2 + curve;
  return Array.from({ length: n }, (_, i) => {
    const s = ((i + 0.5) / n) * L;
    if (s < side) return [[X0 - 18, H - FOOT - s], 0];
    if (s > side + curve) return [[X1 + 18, TOP + RY + (s - side - curve)], 180];
    const a = Math.PI + ((s - side) / curve) * Math.PI;
    return [[500 + Math.cos(a) * (RAD + 18), TOP + RY + Math.sin(a) * (RY + 18)], (a * 180) / Math.PI - 180];
  });
}

/** Walk-through garden arch, heavy with roses. */
export const fallInLoveFrame: FrameDef = {
  id: "frame-fall-in-love",
  category: "fall-in-love",
  name: "Garden Arch",
  description: "Climbing roses over an arched garden gate, with a meadow at its feet.",
  tags: ["flowers", "roses", "garden", "arch"],
  palette: { bg: "#E9F2DC", bg2: "#FBD9DC", ink: "#3F6B45", accent: "#E4567B", accent2: "#FFB59E" },
  fonts: { display: { family: "Great Vibes" }, body: { family: "Quicksand", weight: 600 } },
  window: (H) => ({
    path: (c) => arch(c, H),
    bleed: { x: X0, y: TOP, w: X1 - X0, h: H - FOOT - TOP },
    safe: { x: X0 + 58, y: TOP + 112, w: X1 - X0 - 116, h: H - FOOT - TOP - 172 },
  }),
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, lin(c, 0, 0, 0, H, [[0, p.bg2], [0.6, p.bg], [1, mix(p.bg, p.ink, 0.25)]]));
    glow(c, 90, 90, 420, "#ffffff", 0.8);
    // Lattice behind the climbers
    for (let k = -H; k < 1000 + H; k += 74) {
      stroke(c, alpha("#ffffff", 0.7), 6, () => { c.moveTo(k, 0); c.lineTo(k + H, H); c.moveTo(k + H, 0); c.lineTo(k, H); });
    }
    fill(c, "#ffffff", () => arch(c, H, 34));
    stroke(c, alpha(p.ink, 0.25), 3, () => arch(c, H, 34));
  },
  front(c, { H, p }) {
    const r = rng(19);
    stroke(c, alpha(p.ink, 0.35), 4, () => arch(c, H));
    const n = Math.round((H * 2 + 900) / 46);
    const pts = along(H, n);
    stroke(c, p.ink, 7, () => pts.forEach(([[x, y]], i) => { const w = Math.sin(i * 1.3) * 11; if (i) c.lineTo(x + w, y + w * 0.4); else c.moveTo(x, y); }));
    pts.forEach(([[x, y]], i) => {
      for (let k = 0; k < 3; k++) at(c, x + r.range(-16, 16), y + r.range(-16, 16), r.range(0, 360), () => fill(c, mix(p.ink, i % 2 ? "#B9D88A" : "#17402A", r.range(0.05, 0.5)), () => leaf(c, r.range(36, 60), r.range(12, 20))));
    });
    pts.forEach(([[x, y]], i) => {
      const crown = 1 - Math.min(1, Math.abs(i - n / 2) / (n / 2));
      if (i % 2 === 0 || crown > 0.72) rose(c, x + r.range(-14, 14), y + r.range(-12, 12), r.range(22, 32) + crown * 20, r() > 0.45 ? p.accent : p.accent2, r.range(0, 90));
    });
    // Meadow
    for (let i = 0; i < 150; i++) {
      const x = r.range(-20, 1020);
      at(c, x, H + 12, r.range(-16, 16), () => fill(c, mix(p.ink, "#A6CF7A", r()), () => leaf(c, r.range(70, 165), r.range(7, 14))));
    }
    for (let i = 0; i < 17; i++) flower(c, 30 + i * 59 + r.range(-14, 14), H - r.range(28, 118), r.range(17, 31), r.pick([p.accent, p.accent2, "#ffffff", "#FFD873"]), "#E9A13B", 6, r.range(0, 60));
  },
};
