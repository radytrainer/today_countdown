import { type Ctx, alpha, fill, fillBox, group, rng, stroke, text } from "@/lib/draw/core";
import { circle } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

const COL = 170;
const PAD = 40;
const FOOT = 170;

function tile(c: Ctx, kind: number, x: number, y: number, s: number, a: string, b: string) {
  group(c, () => {
    c.beginPath(); c.rect(x, y, s, s); c.clip();
    fillBox(c, { x, y, w: s, h: s }, b);
    if (kind === 0) fill(c, a, () => { c.moveTo(x, y); c.arc(x, y, s, 0, Math.PI / 2); });
    if (kind === 1) for (let i = 0; i < 4; i++) fillBox(c, { x, y: y + (i * s) / 4, w: s, h: s / 8 }, a);
    if (kind === 2) fill(c, a, () => circle(c, x + s / 2, y + s / 2, s * 0.34));
    if (kind === 3) fill(c, a, () => { c.moveTo(x, y + s); c.lineTo(x + s, y); c.lineTo(x + s, y + s); });
    if (kind === 4) { fill(c, a, () => { c.moveTo(x, y + s); c.arc(x + s / 2, y + s, s / 2, Math.PI, 0); }); fill(c, a, () => c.arc(x + s / 2, y + s / 2, s / 2, Math.PI, 0)); }
    if (kind === 5) for (let i = 0; i < 9; i++) fill(c, a, () => circle(c, x + s * (0.2 + 0.3 * (i % 3)), y + s * (0.2 + 0.3 * Math.floor(i / 3)), s * 0.07));
  });
}

/** Off-centre window with a column and base of geometric tiles. */
export const singleFrame: FrameDef = {
  id: "frame-single",
  category: "single",
  name: "Solo Grid",
  description: "An off-centre window held up by a wall of geometric tiles.",
  tags: ["geometric", "minimal", "bold"],
  palette: { bg: "#F4F0E6", bg2: "#1B1B1B", ink: "#1B1B1B", accent: "#FF4B2B", accent2: "#2F56FF" },
  fonts: { display: { family: "Space Grotesk", weight: 700 }, body: { family: "Space Grotesk", weight: 700 } },
  window: (H) => {
    const b = { x: COL + PAD, y: PAD, w: 1000 - COL - PAD * 2, h: H - FOOT - PAD * 2 };
    return { path: (c) => c.rect(b.x, b.y, b.w, b.h), bleed: b, safe: { x: b.x + 26, y: b.y + 26, w: b.w - 52, h: b.h - 52 } };
  },
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, p.bg);
    const r = rng(6);
    const n = Math.round((H - FOOT) / COL);
    const s = (H - FOOT) / n;
    const pairs = [[p.accent, p.bg], [p.bg2, p.accent], [p.bg, p.accent2], [p.accent2, p.bg], [p.bg, p.bg2]];
    const order = [0, 5, 3, 1, 4, 2, 0, 3, 5, 1, 2, 4];
    for (let i = 0; i < n; i++) tile(c, order[i], 0, i * s, Math.max(COL, s), ...(pairs[i % 5] as [string, string]));
    fillBox(c, { x: COL, y: 0, w: 1000, h: H - FOOT }, p.bg);
    for (let i = 0; i < 6; i++) tile(c, order[i + 3], i * FOOT, H - FOOT, FOOT, ...(pairs[(i + Math.floor(r() * 2) + 2) % 5] as [string, string]));
  },
  front(c, { H, p, body, time }) {
    const b = this.window(H).bleed;
    stroke(c, p.ink, 8, () => c.rect(b.x, b.y, b.w, b.h));
    fill(c, p.accent, () => circle(c, b.x + b.w, b.y, 34));
    fillBox(c, { x: b.x + b.w - 190, y: b.y + b.h - 26, w: 190, h: 52 }, p.ink);
    text(c, `Day ${time.dayOfYear}`, b.x + b.w - 95, b.y + b.h, { font: body, size: 30, color: p.bg, align: "center", baseline: "mid" });
    stroke(c, alpha(p.ink, 1), 8, () => { c.moveTo(0, H - FOOT); c.lineTo(1000, H - FOOT); });
  },
};
