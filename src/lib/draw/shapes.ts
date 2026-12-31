/** Reusable paths and small illustrations. Path functions only add to the current path. */
import { type Box, type Ctx, type Pt, TAU, alpha, at, fill, group, mix, radial, rng, stroke } from "./core";

export const circle = (c: Ctx, x: number, y: number, r: number) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); };
export const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) => c.roundRect(x, y, w, h, r);
export function poly(c: Ctx, pts: Pt[]) {
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}
/** Heart about `s` wide, centred on (x, y). */
export function heart(c: Ctx, x: number, y: number, s: number) {
  c.moveTo(x, y - 0.22 * s);
  c.bezierCurveTo(x - 0.1 * s, y - 0.48 * s, x - 0.5 * s, y - 0.48 * s, x - 0.5 * s, y - 0.13 * s);
  c.bezierCurveTo(x - 0.5 * s, y + 0.15 * s, x - 0.18 * s, y + 0.28 * s, x, y + 0.48 * s);
  c.bezierCurveTo(x + 0.18 * s, y + 0.28 * s, x + 0.5 * s, y + 0.15 * s, x + 0.5 * s, y - 0.13 * s);
  c.bezierCurveTo(x + 0.5 * s, y - 0.48 * s, x + 0.1 * s, y - 0.48 * s, x, y - 0.22 * s);
  c.closePath();
}
export function star(c: Ctx, x: number, y: number, r: number, inner = 0.42, points = 5, turn = -90) {
  const pts: Pt[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * TAU + (turn * Math.PI) / 180;
    const q = i % 2 ? r * inner : r;
    pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
  }
  poly(c, pts);
}
export function sparkle(c: Ctx, x: number, y: number, r: number) {
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.closePath();
}
/** Wavy-edged disc, like a daisy or a cookie. */
export function scallop(c: Ctx, x: number, y: number, r: number, bumps: number, depth = 0.1) {
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * TAU;
    const q = r * (1 - depth + depth * Math.cos(a * bumps));
    const px = x + Math.cos(a) * q;
    const py = y + Math.sin(a) * q;
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.closePath();
}
/** Petal pointing up from the origin. */
export function petal(c: Ctx, len: number, w: number) {
  c.moveTo(0, 0);
  c.bezierCurveTo(-w, -len * 0.35, -w * 0.8, -len, 0, -len);
  c.bezierCurveTo(w * 0.8, -len, w, -len * 0.35, 0, 0);
}
export function leaf(c: Ctx, len: number, w: number) {
  c.moveTo(0, 0);
  c.quadraticCurveTo(-w, -len * 0.5, 0, -len);
  c.quadraticCurveTo(w, -len * 0.5, 0, 0);
}
export function cloud(c: Ctx, x: number, y: number, s: number) {
  circle(c, x - 0.32 * s, y, 0.18 * s);
  circle(c, x - 0.1 * s, y - 0.12 * s, 0.25 * s);
  circle(c, x + 0.2 * s, y - 0.05 * s, 0.2 * s);
  circle(c, x + 0.38 * s, y + 0.04 * s, 0.14 * s);
  c.roundRect(x - 0.45 * s, y - 0.02 * s, 0.95 * s, 0.2 * s, 0.1 * s);
}

export function flower(c: Ctx, x: number, y: number, r: number, color: string, core: string, petals = 5, turn = 0) {
  at(c, x, y, turn, () => {
    for (let i = 0; i < petals; i++) at(c, 0, 0, (i * 360) / petals, () => fill(c, color, () => petal(c, r, (r * 3.1) / petals)));
    fill(c, core, () => circle(c, 0, 0, r * 0.24));
  });
}
/** Layered rose made from offset petals. */
export function rose(c: Ctx, x: number, y: number, r: number, color: string, turn = 0) {
  at(c, x, y, turn, () => {
    [1, 0.78, 0.56, 0.34].forEach((k, ring) => {
      const n = 7 - ring;
      for (let i = 0; i < n; i++) {
        at(c, 0, 0, (i * 360) / n + ring * 24, () => {
          fill(c, mix(color, ring % 2 ? "#ffffff" : "#5a0a24", 0.08 + ring * 0.08), () => {
            c.ellipse(0, -r * k * 0.52, r * k * 0.5, r * k * 0.5, 0, 0, TAU);
          });
        });
      }
    });
    stroke(c, alpha(mix(color, "#5a0a24", 0.5), 0.7), r * 0.05, () => {
      for (let i = 0; i < 40; i++) {
        const a = i * 0.32;
        const q = (i / 40) * r * 0.3;
        if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
        else c.moveTo(0, 0);
      }
    });
  });
}
export function butterfly(c: Ctx, x: number, y: number, s: number, deg: number, upper: string, lower: string, body = "#3a2b4d") {
  at(c, x, y, deg, () => {
    for (const side of [-1, 1]) {
      group(c, () => {
        c.scale(side * s, s);
        fill(c, lower, () => {
          c.moveTo(0, 0.02);
          c.bezierCurveTo(0.2, 0.05, 0.42, 0.2, 0.32, 0.42);
          c.bezierCurveTo(0.22, 0.58, 0.04, 0.36, 0, 0.12);
        });
        fill(c, upper, () => {
          c.moveTo(0, 0.05);
          c.bezierCurveTo(0.08, -0.25, 0.35, -0.55, 0.52, -0.42);
          c.bezierCurveTo(0.66, -0.28, 0.45, 0.08, 0, 0.1);
        });
        fill(c, alpha("#ffffff", 0.55), () => { circle(c, 0.4, -0.27, 0.06); circle(c, 0.27, -0.14, 0.04); circle(c, 0.22, 0.3, 0.045); });
        stroke(c, body, 0.022, () => { c.moveTo(0.01, -0.12); c.quadraticCurveTo(0.05, -0.32, 0.15, -0.36); });
      });
    }
    fill(c, body, () => c.ellipse(0, s * 0.06, s * 0.035, s * 0.2, 0, 0, TAU));
  });
}
/** Top-view airplane pointing right. */
export function plane(c: Ctx, x: number, y: number, s: number, deg: number, color: string) {
  at(c, x, y, deg, () => {
    fill(c, color, () => poly(c, [
      [0.5, 0], [0.4, -0.06], [0.14, -0.07], [-0.12, -0.46], [-0.22, -0.46], [-0.08, -0.07], [-0.32, -0.06], [-0.42, -0.2], [-0.5, -0.2],
      [-0.44, 0], [-0.5, 0.2], [-0.42, 0.2], [-0.32, 0.06], [-0.08, 0.07], [-0.22, 0.46], [-0.12, 0.46], [0.14, 0.07], [0.4, 0.06],
    ]));
  }, s);
}
/** Crescent: outer disc minus a shifted disc. Draw with fill(). */
export function crescent(c: Ctx, x: number, y: number, r: number, bite = 0.42) {
  const d = r * bite;
  const a = Math.acos(d / 2 / r);
  c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  c.arc(x, y, r, a, TAU - a);
  c.arc(x + d, y, r, Math.PI + a, Math.PI - a, true);
  c.closePath();
}
/** A small seated figure looking to the right. Origin is the seat. */
export function sitter(c: Ctx, x: number, y: number, s: number, color: string, flip = false) {
  at(c, x, y, 0, () => {
    fill(c, color, () => {
      circle(c, 0.02, -0.83, 0.13);
      c.moveTo(-0.16, 0.03);
      c.bezierCurveTo(-0.24, -0.3, -0.2, -0.62, -0.02, -0.7);
      c.bezierCurveTo(0.14, -0.66, 0.14, -0.4, 0.1, -0.18);
      c.lineTo(0.44, -0.15);
      c.quadraticCurveTo(0.52, -0.14, 0.52, -0.05);
      c.lineTo(0.5, 0.36);
      c.lineTo(0.62, 0.42);
      c.lineTo(0.4, 0.43);
      c.lineTo(0.38, 0.03);
      c.closePath();
    });
  }, flip ? -s : s, s);
}

/** Scatters points without visible clumps by jittering a grid. */
export function scatter(b: Box, cols: number, rows: number, seed: number, fn: (x: number, y: number, r: ReturnType<typeof rng>, i: number) => void) {
  const r = rng(seed);
  let i = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) fn(b.x + ((col + r()) / cols) * b.w, b.y + ((row + r()) / rows) * b.h, r, i++);
  }
}
export function stars(c: Ctx, b: Box, count: number, seed: number, color = "#ffffff") {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = b.x + r() * b.w;
    const y = b.y + r() * b.h;
    const size = 0.8 + r() ** 5 * 4.5;
    fill(c, alpha(color, r.range(0.25, 0.95)), () => (size > 3.6 ? sparkle(c, x, y, size * 2.6) : circle(c, x, y, size)));
  }
}
export function glow(c: Ctx, x: number, y: number, r: number, color: string, a = 0.6) {
  c.fillStyle = radial(c, x, y, 0, r, [[0, alpha(color, a)], [0.45, alpha(color, a * 0.35)], [1, alpha(color, 0)]]);
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
/** Fine paper fibre / film grain. */
export function speckle(c: Ctx, b: Box, count: number, seed: number, color: string, a: number, size = 2) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    c.fillStyle = alpha(color, a * r());
    c.fillRect(b.x + r() * b.w, b.y + r() * b.h, size * (0.5 + r()), size * (0.4 + r() * 0.6));
  }
}
