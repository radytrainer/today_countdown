import { type Ctx, alpha, arcText, at, fill, fillBox, group, shadow, stroke, text } from "@/lib/draw/core";
import { circle, plane, poly } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

/** Coarse land mask, one character per 9 degrees or so. */
const MAP = [
  "....##..#####...........#..###......",
  ".########.###....#.###############..",
  "..#######..#....#################...",
  "...######......#.##############.#...",
  "...#####.......##.#.##########.#....",
  "....####........#..###########......",
  ".....##.#......######.########......",
  "......###......#######..##.##.......",
  "........###....########..#..#.#.....",
  "........#####....#####.......##.#...",
  ".........####....####.........#..#..",
  ".........###.....###.#.......####...",
  ".........##.......##........#####...",
  ".........#...................#..#.#.",
  ".........#..........................",
];
const EDGE = 38;
const FOOT = 250;

function perforated(c: Ctx, x: number, y: number, w: number, h: number) {
  const r = 11;
  const nx = Math.round(w / 34);
  const ny = Math.round(h / 34);
  const sx = w / nx, sy = h / ny;
  c.moveTo(x, y);
  for (let i = 0; i < nx; i++) { c.lineTo(x + sx * (i + 0.5) - r, y); c.arc(x + sx * (i + 0.5), y, r, Math.PI, 0, true); }
  c.lineTo(x + w, y);
  for (let i = 0; i < ny; i++) { c.lineTo(x + w, y + sy * (i + 0.5) - r); c.arc(x + w, y + sy * (i + 0.5), r, -Math.PI / 2, Math.PI / 2, true); }
  c.lineTo(x + w, y + h);
  for (let i = nx - 1; i >= 0; i--) { c.lineTo(x + sx * (i + 0.5) + r, y + h); c.arc(x + sx * (i + 0.5), y + h, r, 0, Math.PI, true); }
  c.lineTo(x, y + h);
  for (let i = ny - 1; i >= 0; i--) { c.lineTo(x, y + sy * (i + 0.5) + r); c.arc(x, y + sy * (i + 0.5), r, Math.PI / 2, -Math.PI / 2, true); }
  c.closePath();
}

/** Airmail envelope: perforated stamp window, dotted atlas, postmark and passport code. */
export const longDistanceFrame: FrameDef = {
  id: "frame-long-distance",
  category: "long-distance",
  name: "Par Avion",
  description: "Airmail stripes, a perforated stamp window, a dotted atlas and a fresh postmark.",
  tags: ["travel", "passport", "map", "airplane"],
  palette: { bg: "#F6EEDC", bg2: "#9FB8B4", ink: "#23405E", accent: "#D6403A", accent2: "#2C63A8" },
  fonts: { display: { family: "Space Mono", weight: 700 }, body: { family: "Space Mono", weight: 400 } },
  window: (H) => {
    const b = { x: 104, y: 98, w: 792, h: H - 98 - FOOT };
    return { path: (c) => c.rect(b.x, b.y, b.w, b.h), bleed: b, safe: { x: b.x + 26, y: b.y + 26, w: b.w - 52, h: b.h - 52 } };
  },
  back(c, { H, p, text: t, body, display }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, p.bg);
    group(c, () => {
      c.beginPath();
      c.rect(0, 0, 1000, H);
      c.rect(EDGE, EDGE, 1000 - EDGE * 2, H - EDGE * 2);
      c.clip("evenodd");
      let i = 0;
      for (let s = -H; s < 1000 + H; s += 58) fill(c, i++ % 2 ? p.accent : p.accent2, () => poly(c, [[s, 0], [s + 34, 0], [s + 34 - H, H], [s - H, H]]));
    });
    const b = this.window(H).bleed;
    shadow(c, 18, "rgba(40,30,10,.35)", 0, 6, () => fill(c, "#FFFDF6", () => perforated(c, b.x - 24, b.y - 24, b.w + 48, b.h + 48)));
    // Atlas
    const y0 = H - FOOT + 38;
    MAP.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") fill(c, p.bg2, () => circle(c, 88 + i * 11.4, y0 + j * 9.6, 4.1)); }));
    // Passport code line
    const code = (s: string) => s.toUpperCase().normalize("NFD").replace(/[^A-Z]+/g, "<");
    const l = `P<${code(t.nameA) || "YOU"}<<${code(t.nameB) || "ME"}`.slice(0, 34).padEnd(36, "<");
    text(c, l, 88, H - 58, { font: body, size: 28, color: p.ink, max: 820 });
    text(c, "Par avion", 560, H - 172, { font: display, size: 40, color: p.accent2 });
    text(c, "miles apart, same day", 560, H - 134, { font: body, size: 23, color: p.ink });
  },
  front(c, { H, p, body, display, time }) {
    // Route from the atlas to the postmark
    group(c, () => { c.setLineDash([12, 10]); stroke(c, p.accent, 4, () => { c.moveTo(196, H - 172); c.quadraticCurveTo(330, H - 262, 474, H - 158); }); });
    fill(c, p.accent, () => { circle(c, 196, H - 172, 8); circle(c, 474, H - 158, 8); });
    plane(c, 340, H - 214, 54, 4, p.ink);
    at(c, 836, H - FOOT - 8, -14, () => {
      c.globalAlpha = 0.88;
      fill(c, alpha(p.bg, 0.8), () => circle(c, 0, 0, 88));
      stroke(c, p.accent, 5, () => circle(c, 0, 0, 88));
      stroke(c, p.accent, 2.5, () => circle(c, 0, 0, 58));
      arcText(c, time.weekday.toUpperCase(), 0, 0, 73, -90, { font: display, size: 21, color: p.accent, ls: 0.1 });
      arcText(c, "ARRIVING SOON", 0, 0, 73, 90, { font: body, size: 17, color: p.accent, inside: true });
      text(c, `${time.day} ${time.month.slice(0, 3)}`, 0, 0, { font: display, size: 32, color: p.accent, align: "center", baseline: "mid", max: 100 });
    });
  },
};
