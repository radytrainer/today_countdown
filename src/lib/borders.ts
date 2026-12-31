import { type Ctx, TAU, alpha, at, fill, fillBox, group, lin, mix, readable, rng, shadow, stroke, text } from "./draw/core";
import type { FontSpec } from "./draw/core";
import { frost } from "./draw/photos";
import { circle, heart, leaf, petal, plane, poly, rr } from "./draw/shapes";
import type { NameLook } from "./name-looks";

/* The artwork around names. Each design paints a plate of w by h at (x, y) and says how the letters look.
   Most have no box: the letters are the design and the ornament grows out of them. */

type Paint = string | CanvasGradient;
export interface Plate {
  c: Ctx; x: number; y: number; w: number; h: number; cy: number;
  /** Room left and right of the letters. Shrinks for long names, so ornaments must stay inside it. */
  pad: number;
  /** Where the letters start and end, for all names and for each. */
  l: number; r: number; parts: { l: number; r: number }[];
  /** Height of the letters. */
  size: number;
  initials: string[]; font: FontSpec;
  love: boolean;
  /** The picture behind is light. */
  light: boolean;
  /** The theme's accent, bright enough to read on dark. */
  bright: string;
  second: string;
  /** The theme's darkest colour. White on a light theme, for designs that let it show through. */
  night: string;
  /** White, or dark on a light theme. */
  line: string;
}
export type Write = (color: Paint, sep: Paint, o?: { dx?: number; dy?: number; outline?: { color: string; width: number } }) => void;
export interface BorderSpec {
  /** Room left and right of the letters, as a share of the height. */
  pad: number;
  /** Colour of the letters and of what stands between two names. */
  ink(q: Plate): [Paint, Paint];
  upper?: boolean;
  /** Letter spacing in em, Latin only. */
  ls?: number;
  /** Text size, 1 is normal. */
  size?: number;
  /** Moves the letters down, as a share of the height. */
  dy?: number;
  /** Shade or glow behind letters that stand on the picture itself. */
  halo?: "dark" | "glow";
  paint(q: Plate): void;
  /** For letters that need more than one coat. */
  letters?(q: Plate, write: Write): void;
}

/* ---- Khmer ---- */
const METALS = [["#fff4c8", "#f0c251", "#b97d1c", "#ffe596"], ["#ffe9d8", "#eda47a", "#a9583a", "#ffd2b4"], ["#fffbe9", "#e8d9a8", "#a08a4e", "#fff3cc"]];
/** Colours of Khmer silk: main, deep. */
const SILKS = [["#a8182f", "#4f0714"], ["#23479c", "#0b1a46"], ["#127a58", "#043526"], ["#80256f", "#360a31"], ["#c4600f", "#5a2404"], ["#0f7683", "#043640"]];
type Metal = string[];
const metalOver = (c: Ctx, m: Metal, y0: number, y1: number) => lin(c, 0, y0, 0, y1, [[0, m[0]], [0.46, m[1]], [0.56, m[2]], [1, m[3]]]);
/** The same for a leaf or petal of this length, which is drawn upward from its own foot. */
const leafGold = (c: Ctx, m: Metal, len: number) => lin(c, 0, -len, 0, 0, [[0, m[0]], [0.55, m[1]], [1, m[2]]]);
const lettersOf = (m: Metal) => (q: Plate): [Paint, Paint] => [lin(q.c, 0, q.cy - q.size * 0.5, 0, q.cy + q.size * 0.5, [[0, m[0]], [0.5, mix(m[1], "#ffffff", 0.25)], [1, m[1]]]), m[1]];

/** For letters that stand on the picture: dark silk on a light one. */
const onPicture = (deep: string, m: Metal, ink: (q: Plate) => [Paint, Paint]) => (q: Plate): [Paint, Paint] => (q.light ? [deep, m[2]] : ink(q));

/** A flame leaf of Khmer carving: full at the foot, its tip bent over. Points up. */
const flame = (c: Ctx, len: number, w: number) => {
  c.moveTo(0, 0);
  c.bezierCurveTo(-w * 1.1, -len * 0.12, -w * 0.95, -len * 0.62, w * 0.35, -len);
  c.bezierCurveTo(w * 0.1, -len * 0.7, w * 1.05, -len * 0.42, 0, 0);
};
/** Carved scrollwork growing outward from (0, 0) to the right, `len` long. */
function scroll(c: Ctx, len: number, h: number, paint: Paint) {
  const y = (k: number) => Math.sin(k * Math.PI * 1.15) * -h * 0.16;
  fill(c, paint, () => {
    // Stem, thinning out
    const n = 26, e = (k: number) => h * 0.032 * (1 - k * 0.75);
    for (let i = 0; i <= n; i++) c.lineTo((i / n) * len, y(i / n) - e(i / n));
    for (let i = n; i >= 0; i--) c.lineTo((i / n) * len, y(i / n) + e(i / n));
    c.closePath();
  });
  for (let i = 0; i < 6; i++) {
    const k = 0.1 + i * 0.145, s = h * (0.44 - i * 0.05);
    for (const v of [1, -1]) at(c, k * len, y(k), v > 0 ? 38 + i * 5 : 142 - i * 5, () => fill(c, paint, () => flame(c, s * (v > 0 ? 1 : 0.8), s * 0.24)), 1, 1);
  }
  at(c, len * 0.97, y(0.97), 78, () => fill(c, paint, () => flame(c, h * 0.2, h * 0.05)));
  fill(c, paint, () => circle(c, 0, 0, h * 0.06));
}
const mirrored = (q: Plate, gap: number, fn: (len: number) => void) => { for (const s of [1, -1]) at(q.c, s > 0 ? q.r + gap : q.l - gap, q.cy, 0, () => fn(q.pad - gap), s, 1); };
/** An open lotus seen from the side, standing on (0, 0). */
function lotus(c: Ctx, s: number, paint: Paint, gap: string) {
  for (const [a, k] of [[-78, 0.72], [78, 0.72], [-54, 0.86], [54, 0.86], [-28, 0.95], [28, 0.95], [0, 1]]) at(c, 0, 0, a, () => { fill(c, gap, () => petal(c, s * k * 1.05, s * 0.25)); fill(c, paint, () => petal(c, s * k, s * 0.2)); });
}
function rumduol(c: Ctx, s: number) {
  for (const a of [60, 180, 300]) at(c, 0, 0, a, () => fill(c, "#f3dc8c", () => petal(c, s * 0.8, s * 0.34)));
  for (const a of [0, 120, 240]) at(c, 0, 0, a, () => fill(c, lin(c, 0, 0, 0, -s, [[0, "#e6c15a"], [1, "#fff8dc"]]), () => petal(c, s, s * 0.42)));
  fill(c, "#b7791b", () => circle(c, 0, 0, s * 0.2));
}
/** Woven diamonds with the stepped edges of ikat. */
function ikat(c: Ctx, x: number, y: number, w: number, h: number, a: string, b: string, spark: string) {
  const n = Math.max(1, Math.round(w / (h * 0.6))), k = w / n, steps = 6;
  for (let i = 0; i < n; i++) for (const [size, color] of [[1, a], [0.68, b], [0.38, spark], [0.16, b]] as const) for (let j = -steps; j < steps; j++) {
    const t = (j + 0.5) / steps, half = (k / 2) * size * (1 - Math.abs(t));
    fillBox(c, { x: x + (i + 0.5) * k - half, y: y + h / 2 + ((h / 2) * size * j) / steps, w: half * 2, h: (h / 2) * (size / steps) + 0.6 }, color);
  }
}
const drop = (q: Plate, fn: () => void) => shadow(q.c, q.h * 0.2, "rgba(0,0,0,.45)", 0, q.h * 0.05, fn);

const KHMER: ((m: Metal, s: string[]) => BorderSpec)[] = [
  // Carved scrolls growing out of the name, as on a temple lintel
  (m, [, deep]) => ({ pad: 1.45, size: 1.1, halo: "dark", ink: onPicture(deep, m, lettersOf(m)), paint(q) {
    const gold = metalOver(q.c, m, -q.h * 0.4, q.h * 0.4);
    shadow(q.c, q.h * 0.1, "rgba(0,0,0,.6)", 0, q.h * 0.02, () => mirrored(q, q.h * 0.2, (len) => scroll(q.c, len, q.h, gold)));
  } }),
  // Silk with a woven border and fringes
  (m, [silk, deep]) => ({ pad: 1.25, size: 0.98, ink: lettersOf(m), paint(q) {
    const { c, x, y, w, h, l, r, pad } = q, t = y + h * 0.1, k = h * 0.8, e = pad - h * 0.22, f = h * 0.14;
    stroke(c, m[1], h * 0.012, () => { for (let i = 0; i <= 22; i++) { const v = t + (k * i) / 22; c.moveTo(x, v); c.lineTo(x + f, v); c.moveTo(x + w - f, v); c.lineTo(x + w, v); } });
    drop(q, () => fillBox(c, { x: x + f, y: t, w: w - f * 2, h: k }, lin(c, 0, t, 0, t + k, [[0, silk], [0.5, mix(silk, deep, 0.45)], [1, deep]])));
    for (const s of [0, 1]) { const bx = s ? r + h * 0.22 : x + f, bw = e - f; ikat(c, bx, t + k * 0.12, bw, k * 0.76, mix(silk, "#ffffff", 0.18), deep, m[1]); }
    const gold = metalOver(c, m, t, t + k);
    for (const v of [t + k * 0.03, t + k * 0.94]) fillBox(c, { x: x + f, y: v, w: w - f * 2, h: h * 0.026 }, gold);
    for (const v of [l - h * 0.2, r + h * 0.18]) fillBox(c, { x: v, y: t, w: h * 0.022, h: k }, gold);
  } }),
  // Two nagas whose bodies meet under the name
  (m, [, deep]) => ({ pad: 1.05, size: 1.06, dy: -0.07, halo: "dark", ink: onPicture(deep, m, lettersOf(m)), paint(q) {
    const { c, x, w, y, h, l, r, pad } = q, gold = metalOver(c, m, y, y + h), mid = x + w / 2, by = y + h * 0.9, nx = pad * 0.52;
    shadow(c, h * 0.1, "rgba(0,0,0,.6)", 0, h * 0.02, () => { for (const s of [1, -1]) at(c, s > 0 ? r : l, 0, 0, () => {
      const far = s * (mid - (s > 0 ? r : l));
      stroke(c, gold, h * 0.075, () => { c.lineCap = "round"; c.moveTo(far + h * 0.16, by); c.lineTo(nx * 0.2, by); c.bezierCurveTo(nx * 1.5, by, nx * 1.75, by - h * 0.22, nx * 1.05, by - h * 0.42); });
      stroke(c, alpha(m[2], 0.9), h * 0.012, () => { for (let v = far + h * 0.2; v < nx * 0.3; v += h * 0.075) { c.moveTo(v, by - h * 0.03); c.lineTo(v + h * 0.03, by + h * 0.03); } });
      // Hood of seven heads
      at(c, nx * 1.02, by - h * 0.36, 12, () => {
        for (const [a, k] of [[-66, 0.32], [66, 0.32], [-45, 0.39], [45, 0.39], [-23, 0.45], [23, 0.45], [0, 0.53]]) at(c, 0, 0, a, () => { fill(c, "rgba(40,20,4,.75)", () => petal(c, h * k * 1.07, h * 0.1)); fill(c, leafGold(c, m, h * k), () => petal(c, h * k, h * 0.08)); fill(c, "rgba(60,25,5,.9)", () => circle(c, 0, -h * k * 0.72, h * 0.017)); });
      });
    }, s, 1); });
    at(c, mid, by + h * 0.03, 0, () => lotus(c, h * 0.2, leafGold(c, m, h * 0.2), "rgba(40,20,4,.8)"));
  } }),
  // The name floats over an open lotus
  (m, [silk, deep]) => ({ pad: 0.62, size: 1.08, dy: -0.17, halo: "dark", ink: onPicture(deep, m, () => ["#fffaf0", m[1]]), paint(q) {
    const { c, x, w, y, h } = q, by = y + h * 0.97, mid = x + w / 2, tint = lin(c, 0, -h * 0.34, 0, 0, [[0, "#fff3f4"], [0.45, "#ffb3cb"], [1, "#d8437f"]]);
    for (const s of [1, -1]) stroke(c, lin(c, mid + s * h * 0.36, 0, mid + (s * w) / 2, 0, [[0, m[1]], [1, alpha(m[1], 0)]]), h * 0.02, () => { c.moveTo(mid + s * h * 0.36, by - h * 0.05); c.quadraticCurveTo(mid + s * w * 0.3, by - h * 0.12, mid + (s * w) / 2, by - h * 0.05); });
    shadow(c, h * 0.12, "rgba(0,0,0,.5)", 0, h * 0.02, () => at(c, mid, by, 0, () => lotus(c, h * 0.34, tint, alpha(mix(silk, "#000000", 0.55), 0.85))));
    fill(c, m[1], () => { for (const s of [-1, 1]) for (const i of [0, 1, 2]) circle(c, mid + s * h * (0.46 + i * 0.12), by - h * 0.12, h * (0.026 - i * 0.006)); });
  } }),
  // Under a palace roof with its spire and turned-up ends
  (m, [silk, deep]) => ({ pad: 0.92, size: 0.92, dy: 0.17, ink: () => ["#fff6df", m[1]], paint(q) {
    const { c, x, w, y, h } = q, mid = x + w / 2, eave = y + h * 0.4, foot = y + h, gold = metalOver(c, m, y - h * 0.1, y + h * 0.45), i = h * 0.24;
    drop(q, () => fill(c, lin(c, 0, eave, 0, foot, [[0, silk], [1, deep]]), () => c.rect(x + i, eave - h * 0.05, w - i * 2, foot - eave)));
    const roof = (d: number) => { c.moveTo(mid, y + d * 0.5); for (const s of [1, -1]) { if (s < 0) c.lineTo(x + d * 2, eave - h * 0.17 + d); const X = (v: number) => mid + s * v, e = w / 2 - d * 2; if (s > 0) { c.bezierCurveTo(X(w * 0.12), y + h * 0.2 + d, X(e * 0.72), eave - h * 0.1 + d, X(e), eave - h * 0.17 + d); c.quadraticCurveTo(X(e - h * 0.08), eave + h * 0.02 - d * 0.3, X(e - h * 0.3), eave + h * 0.02 - d * 0.3); c.lineTo(X(-(e - h * 0.3)), eave + h * 0.02 - d * 0.3); c.quadraticCurveTo(X(-(e - h * 0.08)), eave + h * 0.02 - d * 0.3, X(-e), eave - h * 0.17 + d); } else c.bezierCurveTo(X(e * 0.72), eave - h * 0.1 + d, X(w * 0.12), y + h * 0.2 + d, mid, y + d * 0.5); } c.closePath(); };
    drop(q, () => fill(c, gold, () => roof(0)));
    fill(c, lin(c, 0, y, 0, eave, [[0, mix(silk, "#ffffff", 0.1)], [1, deep]]), () => roof(h * 0.045));
    // Spire, and flames along the ridge
    fill(c, gold, () => { c.moveTo(mid - h * 0.055, y + h * 0.1); c.quadraticCurveTo(mid - h * 0.012, y - h * 0.02, mid, y - h * 0.2); c.quadraticCurveTo(mid + h * 0.012, y - h * 0.02, mid + h * 0.055, y + h * 0.1); c.closePath(); });
    for (const s of [1, -1]) for (const k of [0.3, 0.55, 0.8]) at(c, mid + (s * w * k) / 2, eave - h * (0.31 - k * 0.19), 0, () => { c.rotate(0.35); fill(c, leafGold(c, m, h * 0.13), () => flame(c, h * 0.13, h * 0.035)); }, s, 1);
    at(c, mid, eave - h * 0.02, 0, () => lotus(c, h * 0.15, leafGold(c, m, h * 0.15), deep));
    for (const v of [foot - h * 0.09, foot - h * 0.05]) fillBox(c, { x: x + i - h * 0.05, y: v, w: w - i * 2 + h * 0.1, h: h * (v > foot - h * 0.07 ? 0.05 : 0.018) }, metalOver(c, m, foot - h * 0.1, foot));
  } }),
  // A page of a palm leaf book, tied with a cord
  (m, [silk]) => ({ pad: 1.05, size: 0.98, ink: () => ["#40220c", mix(silk, "#000000", 0.1)], paint(q) {
    const { c, x, y, w, h } = q, r = rng(9), t = y + h * 0.12, k = h * 0.76;
    const page = () => { c.moveTo(x + h * 0.06, t); c.quadraticCurveTo(x + w / 2, t + h * 0.035, x + w - h * 0.05, t); c.quadraticCurveTo(x + w + h * 0.02, t + k / 2, x + w - h * 0.07, t + k); c.quadraticCurveTo(x + w / 2, t + k - h * 0.03, x + h * 0.04, t + k); c.quadraticCurveTo(x - h * 0.02, t + k / 2, x + h * 0.06, t); };
    drop(q, () => { c.save(); c.translate(h * 0.03, h * 0.07); fill(c, "#9b7440", page); c.restore(); });
    fill(c, lin(c, 0, t, 0, t + k, [[0, "#efd9a5"], [0.5, "#e2c483"], [1, "#cfa861"]]), page);
    group(c, () => { c.beginPath(); page(); c.clip();
      for (let i = 0; i < 60; i++) { const v = t + r() * k; stroke(c, i % 2 ? "rgba(120,78,28,.16)" : "rgba(255,245,205,.3)", h * 0.007, () => { c.moveTo(x, v); c.lineTo(x + w, v + r.range(-1, 1) * h * 0.02); }); }
      stroke(c, "rgba(94,54,16,.5)", h * 0.01, () => { for (const v of [t + k * 0.13, t + k * 0.87]) { c.moveTo(x + h * 0.14, v); c.lineTo(x + w - h * 0.14, v); } });
    });
    for (const s of [0, 1]) { const hx = s ? x + w - h * 0.52 : x + h * 0.52; stroke(c, silk, h * 0.035, () => { c.moveTo(hx, t - h * 0.03); c.lineTo(hx, t + k + h * 0.03); }); stroke(c, mix(silk, "#ffffff", 0.35), h * 0.01, () => { c.moveTo(hx - h * 0.008, t - h * 0.03); c.lineTo(hx - h * 0.008, t + k + h * 0.03); }); fill(c, "#5c3413", () => circle(c, hx, t + k / 2, h * 0.06)); fill(c, silk, () => circle(c, hx, t + k / 2, h * 0.035)); }
  } }),
  // Lacquer plaque with carved gold corners
  (m, [silk, deep]) => ({ pad: 0.8, size: 1.02, ink: lettersOf(m), paint(q) {
    const { c, x, y, w, h } = q, gold = metalOver(c, m, y, y + h), i = h * 0.1, a = x + i, b = y + i, W = w - i * 2, H = h - i * 2;
    drop(q, () => fill(c, lin(c, x, y, x + w, y + h, [[0, silk], [0.55, mix(silk, deep, 0.6)], [1, deep]]), () => c.rect(a, b, W, H)));
    // Sheen of polished lacquer
    fill(c, lin(c, 0, b, 0, b + H * 0.5, [[0, "rgba(255,255,255,.2)"], [1, "rgba(255,255,255,0)"]]), () => { c.moveTo(a, b); c.lineTo(a + W, b); c.lineTo(a + W, b + H * 0.28); c.quadraticCurveTo(a + W / 2, b + H * 0.5, a, b + H * 0.28); });
    stroke(c, gold, h * 0.04, () => c.rect(a, b, W, H));
    stroke(c, alpha(m[1], 0.7), h * 0.01, () => c.rect(a + h * 0.07, b + h * 0.07, W - h * 0.14, H - h * 0.14));
    for (const sx of [1, -1]) for (const sy of [1, -1]) at(c, sx > 0 ? x + i * 0.9 : x + w - i * 0.9, sy > 0 ? y + i * 0.9 : y + h - i * 0.9, 0, () => {
      for (const [t, k] of [[96, 0.4], [174, 0.36], [118, 0.3], [152, 0.3], [135, 0.42]]) at(c, 0, 0, t, () => { fill(c, deep, () => flame(c, h * k * 1.1, h * 0.085)); fill(c, leafGold(c, m, h * k), () => flame(c, h * k, h * 0.065)); });
      fill(c, m[1], () => circle(c, 0, 0, h * 0.055));
    }, sx, sy);
  } }),
  // A garland of rumduol and jasmine hung beneath
  (m, [silk, deep]) => ({ pad: 0.85, size: 1.08, dy: -0.12, halo: "dark", ink: onPicture(deep, m, () => ["#fffdf3", m[1]]), paint(q) {
    const { c, x, y, w, h } = q, a = x + h * 0.2, b = x + w - h * 0.2, top = y + h * 0.42, n = Math.max(12, Math.round((b - a) / (h * 0.1)));
    const p = (t: number): [number, number] => [a + (b - a) * t, top + h * 0.5 * (1 - (2 * t - 1) ** 4)];
    shadow(c, h * 0.07, "rgba(0,0,0,.55)", 0, h * 0.02, () => {
      for (let i = 0; i <= n; i++) { const [px, py] = p(i / n); fill(c, i % 2 ? "#ffffff" : "#fdf3d6", () => c.ellipse(px, py, h * 0.055, h * 0.042, i, 0, TAU)); }
      for (const [t, s] of [[0, 0.17], [1, 0.17], [0.5, 0.19], [0.2, 0.12], [0.8, 0.12]]) { const [px, py] = p(t); at(c, px, py, t * 360, () => rumduol(c, h * s)); }
      for (const e of [a, b]) { stroke(c, silk, h * 0.02, () => { for (const k of [-1, 0, 1]) { c.moveTo(e, top + h * 0.16); c.quadraticCurveTo(e + k * h * 0.02, top + h * 0.3, e + k * h * 0.05, top + h * 0.44); } }); fill(c, m[1], () => circle(c, e, top + h * 0.17, h * 0.035)); }
    });
  } }),
  // Krama, the checked scarf
  (m, [silk, deep]) => ({ pad: 0.95, size: 0.96, ink: () => [deep, silk], paint(q) {
    const { c, x, y, w, h, l, r } = q, t = y + h * 0.08, k = h * 0.84, f = h * 0.16, cell = h * 0.105;
    stroke(c, "#fff8ec", h * 0.018, () => { for (let i = 0; i <= 16; i++) { const v = t + (k * i) / 16; c.moveTo(x, v + (i % 2) * h * 0.01); c.lineTo(x + f, v); c.moveTo(x + w - f, v); c.lineTo(x + w, v + (i % 2) * h * 0.01); } });
    drop(q, () => fillBox(c, { x: x + f, y: t, w: w - f * 2, h: k }, "#fff8ec"));
    group(c, () => { c.beginPath(); c.rect(x + f, t, w - f * 2, k); c.clip(); c.fillStyle = alpha(silk, 0.62); for (let v = x + f; v < x + w; v += cell * 2) c.fillRect(v, t, cell, k); for (let v = t; v < t + k; v += cell * 2) c.fillRect(x, v, w, cell); });
    fillBox(c, { x: l - h * 0.24, y: t + k * 0.13, w: r - l + h * 0.48, h: k * 0.74 }, "#fffaf0");
    stroke(c, silk, h * 0.018, () => c.rect(l - h * 0.2, t + k * 0.17, r - l + h * 0.4, k * 0.66));
  } }),
];
/** Every number gives another mix of design, silk and metal. */
const khmerBorder = (n: number) => { const round = Math.floor(n / KHMER.length); return KHMER[n % KHMER.length](METALS[(n + round) % 4 === 3 ? 1 : (n + round * 2) % 7 === 5 ? 2 : 0], SILKS[(n + round * 2) % SILKS.length]); };

/* ---- The other families ---- */
const LINE = (q: Plate): [Paint, Paint] => [q.line, q.bright];
const pill = (q: Plate, d = 0) => rr(q.c, q.x + d, q.y + d, q.w - d * 2, q.h - d * 2, q.h / 2 - d);
const box = (q: Plate, d = 0, r = 0) => rr(q.c, q.x + d, q.y + d, q.w - d * 2, q.h - d * 2, r);
const fade = (c: Ctx, x0: number, x1: number, a: string) => lin(c, x0, 0, x1, 0, [[0, alpha(a, 0)], [0.25, a], [0.75, a], [1, alpha(a, 0)]]);
const across = (q: Plate, ...s: string[]) => lin(q.c, q.l, q.cy - q.size / 2, q.r, q.cy + q.size / 2, s.map((x, i) => [i / (s.length - 1), x]));
/** A dry brush stroke from left to right. */
function brush(q: Plate, x0: number, x1: number, y: number, k: number, paint: Paint) {
  const { c } = q, r = rng(21);
  fill(c, paint, () => { c.moveTo(x0 + k * 0.2, y - k * 0.42); c.bezierCurveTo(x0 + (x1 - x0) * 0.3, y - k * 0.6, x0 + (x1 - x0) * 0.7, y - k * 0.4, x1, y - k * 0.52); c.lineTo(x1 - k * 0.12, y - k * 0.1); c.lineTo(x1 + k * 0.08, y + k * 0.08); c.lineTo(x1 - k * 0.22, y + k * 0.44); c.bezierCurveTo(x0 + (x1 - x0) * 0.7, y + k * 0.58, x0 + (x1 - x0) * 0.3, y + k * 0.42, x0, y + k * 0.5); c.lineTo(x0 + k * 0.14, y + k * 0.12); c.lineTo(x0 - k * 0.1, y - k * 0.06); c.closePath(); });
  for (let i = 0; i < 9; i++) { const v = y + (r() - 0.5) * k * 0.9, s = r() * k * 0.35, e = i % 2; stroke(c, paint, k * r.range(0.03, 0.08), () => { c.moveTo(e ? x1 - k * 0.2 : x0 + k * 0.2, v); c.lineTo(e ? x1 + s : x0 - s, v + r.range(-1, 1)); }); }
}

const glass: BorderSpec = { pad: 0.5, ink: () => ["#ffffff", "#ffffff"], paint(q) {
  const { c, x, y, w, h, night, bright } = q;
  drop(q, () => fill(c, alpha(night, 0.3), () => pill(q, h * 0.06)));
  frost(c, () => pill(q, h * 0.06), alpha(night, q.light ? 0.78 : 0.45));
  fill(c, lin(c, 0, y, 0, y + h * 0.5, [[0, "rgba(255,255,255,.28)"], [1, "rgba(255,255,255,0)"]]), () => pill(q, h * 0.06));
  stroke(c, lin(c, x, y, x + w, y + h, [[0, "rgba(255,255,255,.95)"], [0.45, "rgba(255,255,255,.2)"], [1, bright]]), h * 0.02, () => pill(q, h * 0.07));
} };
const gradient: BorderSpec = { pad: 0.5, ink: (q) => [across(q, "#ffffff", mix(q.bright, "#ffffff", 0.45)), q.bright], paint(q) {
  const { c, x, y, w, h, night, bright, second } = q;
  shadow(c, h * 0.35, alpha(second, 0.8), 0, 0, () => fill(c, lin(c, x, y, x + w, y + h, [[0, bright], [0.5, second], [1, bright]]), () => box(q, h * 0.06, h * 0.26)));
  fill(c, night, () => box(q, h * 0.1, h * 0.22));
} };
/** White gas has no colour to glow in, so pale accents turn ice blue. */
const gas = (q: Plate) => ([1, 3, 5].every((i) => parseInt(q.bright.slice(i, i + 2), 16) > 190) ? "#5fd4ff" : q.bright);
/** Letters bent from glass tube, no sign board. */
const neon: BorderSpec = { pad: 0.45, size: 1.12, dy: -0.06, ink: (q) => [mix(q.bright, "#ffffff", 0.82), q.bright], paint(q) {
  const { c, l, r, y, h, night } = q, bright = gas(q), u = () => { c.lineCap = "round"; c.moveTo(l, y + h * 0.9); c.lineTo(r - h * 0.3, y + h * 0.9); c.moveTo(r - h * 0.14, y + h * 0.9); c.lineTo(r, y + h * 0.9); };
  // On a light picture the sign gets a dark wall to hang on
  if (q.light) drop(q, () => fill(c, mix(night, "#000000", 0.35), () => rr(c, q.x + h * 0.04, y, q.w - h * 0.08, h * 1.04, h * 0.2)));
  else shadow(c, h * 0.5, night, 0, 0, () => fill(c, alpha(night, 0.55), () => rr(c, l, y + h * 0.1, r - l, h * 0.7, h * 0.3)));
  for (const b of [0.4, 0.15]) shadow(c, h * b, bright, 0, 0, () => stroke(c, bright, h * 0.04, u));
  stroke(c, "#ffffff", h * 0.014, u);
}, letters(q, write) { const { c, h } = q, bright = gas(q), t = { color: bright, width: h * 0.02 }; for (const b of [0.42, 0.14]) shadow(c, h * b, bright, 0, 0, () => write(bright, bright, { outline: t })); write("#ffffff", "#ffffff"); } };
const ribbon: BorderSpec = { pad: 0.85, dy: -0.06, ink: (q) => [readable(q.bright), readable(q.bright)], paint(q) {
  const { c, x, y, w, h, bright } = q, t = h * 0.42, d = h * 0.14, deep = mix(bright, "#000000", 0.42), k = h * 0.06;
  for (const s of [1, -1]) { const e = s > 0 ? x : x + w; fill(c, mix(bright, "#000000", 0.2), () => poly(c, [[e, y + d + k], [e + s * t * 1.3, y + d + k], [e + s * t * 1.3, y + h], [e, y + h], [e + s * t * 0.5, y + d + k + (h - d - k) / 2]])); fill(c, deep, () => poly(c, [[e + s * t, y + h - d], [e + s * t * 1.3, y + h - d], [e + s * t * 1.3, y + h]])); }
  drop(q, () => fill(c, lin(c, 0, y, 0, y + h - d, [[0, mix(bright, "#ffffff", 0.22)], [0.5, bright], [1, mix(bright, "#000000", 0.12)]]), () => c.rect(x + t, y + k, w - t * 2, h - d - k)));
  group(c, () => { c.setLineDash([h * 0.05, h * 0.04]); stroke(c, alpha(readable(bright), 0.5), h * 0.013, () => { for (const e of [y + k + h * 0.07, y + h - d - h * 0.07]) { c.moveTo(x + t + h * 0.06, e); c.lineTo(x + w - t - h * 0.06, e); } }); });
} };
const swash = (q: Plate) => { const { c, l, r, y, h, bright } = q, w = r - l; fill(c, bright, () => { c.moveTo(l + w * 0.04, y + h * 0.9); c.bezierCurveTo(l + w * 0.32, y + h * 0.76, l + w * 0.62, y + h * 0.99, r + h * 0.16, y + h * 0.75); c.bezierCurveTo(l + w * 0.66, y + h * 1.08, l + w * 0.34, y + h * 0.84, l + w * 0.04, y + h * 0.9); }); };
const signature: BorderSpec = { pad: 0.3, size: 1.3, dy: -0.08, halo: "dark", ink: LINE, paint: swash };

const MODERN: BorderSpec[] = [
  // Poster letters with an outlined echo
  { pad: 0.24, size: 1.35, upper: true, ls: 0.02, halo: "dark", ink: (q) => [q.bright, q.line], paint() {}, letters(q, write) {
    const d = q.h * 0.055, face = q.line === "#ffffff" ? mix(q.bright, "#ffffff", 0.4) : q.bright;
    for (const k of [2, 1]) write(q.night, q.night, { dx: d * k, dy: d * k * 0.7, outline: { color: mix(q.night, q.bright, k === 2 ? 0.5 : 0.85), width: q.h * 0.024 } });
    write(face, q.line);
  } },
  // Initials in linked rings beside the name
  { pad: 0.3, size: 0.98, ink: () => ["#ffffff", "#ffffff"], paint(q) {
    const { c, x, y, w, h, bright, second, night } = q;
    drop(q, () => fill(c, alpha(night, 0.3), () => box(q, h * 0.08, h * 0.24)));
    frost(c, () => box(q, h * 0.08, h * 0.24), alpha(night, 0.5));
    fill(c, lin(c, x, y, x + w, y + h, [[0, alpha(bright, 0.42)], [0.5, alpha(second, 0.1)], [1, alpha(bright, 0.3)]]), () => box(q, h * 0.08, h * 0.24));
    stroke(c, "rgba(255,255,255,.55)", h * 0.014, () => box(q, h * 0.09, h * 0.23));
    fill(c, bright, () => heart(c, x + w - h * 0.1, y + h * 0.12, h * 0.26));
    stroke(c, "#ffffff", h * 0.025, () => heart(c, x + w - h * 0.1, y + h * 0.12, h * 0.26));
  } },
  neon,
  // On a brush stroke
  { pad: 0.42, size: 1.1, upper: true, ls: 0.02, ink: (q) => [readable(q.bright), readable(q.bright)], paint(q) { brush(q, q.l - q.pad * 0.55, q.r + q.pad * 0.55, q.cy, q.h * 0.8, q.bright); } },
  // Die-cut sticker, a little askew
  { pad: 0.34, size: 1.22, upper: true, ink: (q) => [q.bright, q.second], paint() {}, letters(q, write) {
    const { c, x, w, cy, h } = q, o = (color: string, width: number) => ({ outline: { color, width: h * width } });
    group(c, () => { c.translate(x + w / 2, cy); c.rotate(-Math.min(0.035, (h * 0.12) / w)); c.translate(-x - w / 2, -cy); shadow(c, h * 0.12, "rgba(0,0,0,.5)", 0, h * 0.05, () => write("#ffffff", "#ffffff", o("#ffffff", 0.26))); write("#17131f", "#17131f", o("#17131f", 0.11)); write(lin(c, 0, cy - h * 0.3, 0, cy + h * 0.3, [[0, mix(q.bright, "#ffffff", 0.45)], [0.5, q.bright], [1, mix(q.bright, q.second, 0.35)]]), "#ffffff"); });
  } },
  // Each name on its own card, tilted towards the other
  { pad: 0.34, size: 0.98, ink: (q) => [readable(q.bright), "#ffffff"], paint(q) {
    const { c, y, h, parts, bright, second, love } = q;
    parts.forEach((p, i) => { const col = i ? mix(second, bright, 0.2) : bright, e = h * 0.24, w = p.r - p.l + e * 2; at(c, (p.l + p.r) / 2, y + h / 2, 0, () => { c.rotate((i ? 1 : -1) * Math.min(0.03, (h * 0.07) / w)); drop(q, () => fill(c, lin(c, 0, -h / 2, 0, h / 2, [[0, mix(col, "#ffffff", 0.3)], [1, col]]), () => rr(c, -w / 2, -h * 0.38, w, h * 0.76, h * 0.2))); }); });
    if (parts.length > 1) { const m = (parts[0].r + parts[1].l) / 2; drop(q, () => fill(c, "#ffffff", () => circle(c, m, q.cy, h * 0.21))); if (love) fill(c, "#e8315b", () => heart(c, m, q.cy + h * 0.01, h * 0.25)); else text(c, "&", m, q.cy, { font: q.font, size: h * 0.26, color: "#17131f", align: "center", baseline: "mid" }); }
  }, letters(q, write) { write(readable(q.bright), "rgba(0,0,0,0)"); } },
  // Boarding pass
  { pad: 0.78, size: 0.98, upper: true, ink: (q) => [mix(q.night, "#000000", 0.4), mix(q.night, "#000000", 0.4)], paint(q) {
    const { c, x, y, w, h, bright, night } = q, paper = mix(bright, "#ffffff", 0.82), e = x + w - h * 0.62, t = y + h * 0.06, k = h * 0.88, n = h * 0.08;
    drop(q, () => fill(c, paper, () => { c.moveTo(x, t); c.lineTo(e - n, t); c.arc(e, t, n, Math.PI, 0, true); c.lineTo(x + w, t); c.lineTo(x + w, t + k); c.lineTo(e + n, t + k); c.arc(e, t + k, n, 0, Math.PI, true); c.lineTo(x, t + k); c.closePath(); }));
    fillBox(c, { x, y: t, w: h * 0.13, h: k }, bright);
    group(c, () => { c.setLineDash([h * 0.045, h * 0.045]); stroke(c, alpha(night, 0.45), h * 0.014, () => { c.moveTo(e, t + n * 1.4); c.lineTo(e, t + k - n * 1.4); }); });
    plane(c, (x + h * 0.13 + q.l) / 2, q.cy, h * 0.34, -18, mix(night, "#000000", 0.3));
    const r = rng(5); for (let v = e + h * 0.14; v < x + w - h * 0.12;) { const b = h * r.range(0.012, 0.04); fillBox(c, { x: v, y: t + k * 0.16, w: b, h: k * 0.68 }, mix(night, "#000000", 0.4)); v += b + h * r.range(0.018, 0.03); }
  } },
  // Letters lit from below
  { pad: 0.36, size: 1.18, dy: -0.08, halo: "dark", ink: (q) => [lin(q.c, 0, q.cy - q.size * 0.55, 0, q.cy + q.size * 0.35, [[0, q.line], [0.45, q.line], [1, q.bright]]), q.bright], paint(q) {
    const { c, x, w, y, h, bright } = q, m = x + w / 2, v = y + h * 0.9;
    group(c, () => { c.translate(m, v); c.scale(w / h / 1.7, 0.32); const g = c.createRadialGradient(0, 0, 0, 0, 0, h * 0.85); g.addColorStop(0, alpha(bright, 0.75)); g.addColorStop(1, alpha(bright, 0)); c.fillStyle = g; c.fillRect(-h, -h, h * 2, h); });
    fillBox(c, { x, y: v - h * 0.012, w, h: h * 0.024 }, fade(c, x, x + w, mix(bright, "#ffffff", q.line === "#ffffff" ? 0.5 : 0)));
  } },
];

const PROFESSIONAL: BorderSpec[] = [
  // Monogram, a rule, then the name
  { pad: 1.02, size: 1.02, ls: 0.01, halo: "dark", ink: LINE, paint(q) {
    const { c, x, cy, h, l, bright, initials, font, line } = q, r = Math.min(h * 0.4, q.pad * 0.36), m = x + r + h * 0.02;
    stroke(c, bright, h * 0.024, () => circle(c, m, cy, r)); stroke(c, alpha(bright, 0.7), h * 0.01, () => circle(c, m, cy, r * 0.86));
    text(c, initials.slice(0, 2).join(""), m, cy, { font, size: r * (initials.length > 1 ? 0.82 : 1.05), color: line, align: "center", baseline: "mid", max: r * 1.3 });
    stroke(c, bright, h * 0.016, () => { c.moveTo(l - h * 0.17, cy - h * 0.32); c.lineTo(l - h * 0.17, cy + h * 0.32); });
    fillBox(c, { x: q.r + h * 0.16, y: cy - h * 0.008, w: q.pad - h * 0.16, h: h * 0.016 }, lin(c, q.r + h * 0.16, 0, x + q.w, 0, [[0, bright], [1, alpha(bright, 0)]]));
  } },
  // Art deco sunrise
  { pad: 0.95, size: 1, ls: 0.05, halo: "dark", ink: LINE, paint(q) {
    const { c, y, h, l, r, cy, pad, bright } = q, x0 = l - h * 0.12, x1 = r + h * 0.12;
    for (const [e, k] of [[0.05, 0.022], [0.1, 0.008]]) for (const v of [y + h * e, y + h * (1 - e)]) fillBox(c, { x: x0, y: v - (h * k) / 2, w: x1 - x0, h: h * k }, bright);
    for (const s of [1, -1]) at(c, s > 0 ? x1 : x0, cy, 0, () => { const f = Math.min(pad - h * 0.14, h * 0.62); stroke(c, bright, h * 0.018, () => { for (let i = -4; i <= 4; i++) { const a = (i / 4) * 1.32, k = i % 2 ? 0.78 : 1; c.moveTo(Math.cos(a) * h * 0.17, Math.sin(a) * h * 0.17); c.lineTo(Math.cos(a) * f * k, Math.sin(a) * h * 0.45 * k); } }); stroke(c, bright, h * 0.022, () => { c.moveTo(0, -h * 0.45); c.lineTo(0, h * 0.45); c.moveTo(0, -h * 0.13); c.arc(0, 0, h * 0.13, -TAU / 4, TAU / 4); }); }, s, 1);
  } },
  // Between two laurel branches
  { pad: 0.82, size: 1.1, halo: "dark", ink: LINE, paint(q) {
    const { c, h, bright } = q;
    mirrored(q, h * 0.12, (len) => { const k = Math.min(len, h * 0.62); stroke(c, bright, h * 0.018, () => { c.moveTo(-h * 0.02, h * 0.42); c.quadraticCurveTo(k * 0.95, h * 0.26, k * 0.62, -h * 0.42); }); for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.135, m = 1 - t, px = 2 * m * t * k * 0.95 + t * t * k * 0.62 - m * m * h * 0.02, py = m * m * h * 0.42 + 2 * m * t * h * 0.26 - t * t * h * 0.42, a = 74 - t * 88; for (const s of [-42, 38]) at(c, px, py, a + s, () => fill(c, s < 0 ? bright : mix(bright, "#000000", 0.18), () => leaf(c, h * (0.24 - i * 0.012), h * 0.075))); } at(c, k * 0.62, -h * 0.4, -14, () => fill(c, bright, () => leaf(c, h * 0.18, h * 0.06))); });
  } },
  // Engraved brass
  { pad: 0.62, size: 1.02, ls: 0.01, ink: () => ["#2f1f0b", "#6d4512"], paint(q) {
    const { c, x, y, w, h } = q, r = rng(3);
    drop(q, () => fill(c, lin(c, x, y, x + w, y + h, [[0, "#fff1c4"], [0.28, "#dcae55"], [0.5, "#fbe6a9"], [0.75, "#c8953d"], [1, "#f3d384"]]), () => box(q, h * 0.05, h * 0.1)));
    group(c, () => { c.beginPath(); box(q, h * 0.05, h * 0.1); c.clip(); for (let i = 0; i < 70; i++) { const v = y + r() * h; stroke(c, i % 2 ? "rgba(255,255,255,.16)" : "rgba(90,55,10,.1)", h * 0.006, () => { c.moveTo(x, v); c.lineTo(x + w, v); }); } });
    stroke(c, "rgba(255,255,255,.7)", h * 0.014, () => box(q, h * 0.06, h * 0.09)); stroke(c, "rgba(84,52,12,.7)", h * 0.014, () => box(q, h * 0.13, h * 0.05));
    for (const ex of [x + h * 0.27, x + w - h * 0.27]) { fill(c, lin(c, ex, q.cy - h * 0.05, ex, q.cy + h * 0.05, [[0, "#8a5f22"], [1, "#f9dc97"]]), () => circle(c, ex, q.cy, h * 0.05)); stroke(c, "rgba(60,36,8,.8)", h * 0.012, () => { c.moveTo(ex - h * 0.03, q.cy - h * 0.02); c.lineTo(ex + h * 0.03, q.cy + h * 0.02); }); }
  }, letters(q, write) { write("rgba(255,255,255,.65)", "rgba(255,255,255,.65)", { dy: q.h * 0.012 }); write("#2f1f0b", "#6d4512"); } },
  // Wide capitals between long rules
  { pad: 0.3, size: 0.92, upper: true, ls: 0.2, halo: "dark", ink: LINE, paint(q) {
    const { c, x, y, w, h, bright } = q;
    for (const v of [y + h * 0.1, y + h * 0.9]) { const m = x + w / 2, g = h * 0.13; stroke(c, bright, h * 0.02, () => { c.moveTo(x, v); c.lineTo(m - g, v); c.moveTo(m + g, v); c.lineTo(x + w, v); }); fill(c, bright, () => poly(c, [[m - h * 0.08, v], [m, v - h * 0.05], [m + h * 0.08, v], [m, v + h * 0.05]])); }
  } },
  // Invitation: open frame with flourishes at the corners
  { pad: 0.75, size: 1.02, ls: 0.01, halo: "dark", ink: LINE, paint(q) {
    const { c, x, y, w, h, bright, night } = q, a = h * 0.36;
    fill(c, alpha(night, 0.5), () => box(q, h * 0.08, h * 0.04));
    stroke(c, bright, h * 0.016, () => { for (const v of [y + h * 0.06, y + h * 0.94]) { c.moveTo(x + a, v); c.lineTo(x + w - a, v); } for (const v of [x + h * 0.06, x + w - h * 0.06]) { c.moveTo(v, y + a); c.lineTo(v, y + h - a); } });
    for (const sx of [1, -1]) for (const sy of [1, -1]) at(c, sx > 0 ? x + h * 0.06 : x + w - h * 0.06, sy > 0 ? y + h * 0.06 : y + h * 0.94, 0, () => {
      stroke(c, bright, h * 0.02, () => { c.moveTo(a - h * 0.06, 0); c.bezierCurveTo(h * 0.12, 0, h * 0.06, h * 0.14, h * 0.16, h * 0.16); c.bezierCurveTo(h * 0.25, h * 0.17, h * 0.23, h * 0.05, h * 0.16, h * 0.08); c.moveTo(0, a - h * 0.06); c.bezierCurveTo(0, h * 0.12, h * 0.14, h * 0.06, h * 0.16, h * 0.16); });
      at(c, h * 0.03, h * 0.03, 135, () => fill(c, bright, () => leaf(c, h * 0.13, h * 0.045)));
    }, sx, sy);
  } },
  // Letterpress card
  { pad: 0.55, size: 1.02, ink: (q) => [mix(q.night, "#000000", 0.3), "#b3364f"], paint(q) {
    const { c, x, y, w, h, night } = q, ink = mix(night, "#000000", 0.3);
    drop(q, () => { fill(c, "#e9e0d2", () => c.rect(x + h * 0.03, y + h * 0.09, w - h * 0.06, h * 0.9)); });
    fill(c, lin(c, x, y, x + w, y + h, [[0, "#fffdf8"], [1, "#f4ecdf"]]), () => c.rect(x, y + h * 0.04, w, h * 0.9));
    stroke(c, ink, h * 0.024, () => c.rect(x + h * 0.08, y + h * 0.12, w - h * 0.16, h * 0.74)); stroke(c, ink, h * 0.008, () => c.rect(x + h * 0.125, y + h * 0.165, w - h * 0.25, h * 0.65));
  } },
];

const CLEAN: BorderSpec[] = [
  // Lines that fade out either side
  { pad: 1.15, size: 1.14, halo: "dark", ink: LINE, paint(q) { const { c, h, bright } = q; mirrored(q, h * 0.2, (len) => { fill(c, lin(c, 0, 0, len, 0, [[0, bright], [1, alpha(bright, 0)]]), () => { c.moveTo(0, -h * 0.018); c.lineTo(len, -h * 0.003); c.lineTo(len, h * 0.003); c.lineTo(0, h * 0.018); }); fill(c, bright, () => poly(c, [[-h * 0.05, 0], [0, -h * 0.05], [h * 0.05, 0], [0, h * 0.05]])); }); } },
  // A pen stroke underneath
  { pad: 0.3, size: 1.26, dy: -0.08, halo: "dark", ink: LINE, paint: swash },
  // An arc over the name, like a horizon
  { pad: 0.6, size: 1.05, dy: 0.13, halo: "dark", ink: LINE, paint(q) {
    const { c, x, y, w, h, bright, love } = q, m = x + w / 2, g = h * 0.2, arc = (s: number) => { c.moveTo(m + s * g, y + h * 0.085); c.quadraticCurveTo(m + s * w * 0.3, y + h * 0.1, m + (s * w) / 2, y + h * 0.42); };
    for (const s of [1, -1]) stroke(c, lin(c, m, 0, m + (s * w) / 2, 0, [[0, bright], [1, alpha(bright, 0)]]), h * 0.018, () => arc(s));
    fill(c, bright, () => { if (love) heart(c, m, y + h * 0.09, h * 0.17); else circle(c, m, y + h * 0.08, h * 0.045); });
  } },
  // Paper card with a coloured edge
  { pad: 0.5, size: 1, ink: (q) => [mix(q.night, "#000000", 0.2), mix(q.second, "#000000", 0.2)], paint(q) {
    const { c, x, y, w, h, bright, second } = q;
    drop(q, () => fill(c, "#fffdf9", () => box(q, h * 0.06, h * 0.2)));
    group(c, () => { c.beginPath(); box(q, h * 0.06, h * 0.2); c.clip(); fillBox(c, { x, y: y + h * 0.84, w, h: h * 0.12 }, lin(c, x, 0, x + w, 0, [[0, bright], [1, mix(second, bright, 0.3)]])); });
  } },
  // A bar on each side
  { pad: 0.36, size: 1.16, ls: 0.02, halo: "dark", ink: LINE, paint(q) { const { c, x, y, w, h, bright } = q; for (const e of [x, x + w - h * 0.055]) fill(c, lin(c, 0, y, 0, y + h, [[0, bright], [1, alpha(bright, 0.25)]]), () => rr(c, e, y + h * 0.12, h * 0.055, h * 0.76, h * 0.03)); } },
  // Hairlines above and below that fade at the ends
  { pad: 0.6, size: 1.12, halo: "dark", ink: LINE, paint(q) { const { c, x, y, w, h, bright } = q; for (const [e, k, i] of [[0.07, 0.018, 0], [0.12, 0.007, 0.12], [0.93, 0.018, 0], [0.88, 0.007, 0.12]]) fillBox(c, { x: x + w * i, y: y + h * e, w: w * (1 - i * 2), h: h * k }, fade(c, x + w * i, x + w * (1 - i), bright)); } },
  // A dotted trail that ends in a heart
  { pad: 0.3, size: 1.2, dy: -0.11, halo: "dark", ink: LINE, paint(q) { const { c, x, w, y, h, bright, love } = q, m = x + w / 2, v = y + h * 0.88; fill(c, bright, () => { for (const s of [1, -1]) for (let i = 1; i <= 9; i++) circle(c, m + s * h * (0.12 + i * 0.095), v, h * 0.021 * (1 - i * 0.08)); if (love) heart(c, m, v, h * 0.19); else poly(c, [[m - h * 0.07, v], [m, v - h * 0.07], [m + h * 0.07, v], [m, v + h * 0.07]]); }); } },
];

export function borderOf({ border, variant }: NameLook): BorderSpec {
  switch (border) {
    case "khmer": return khmerBorder(variant);
    case "modern": return MODERN[variant % MODERN.length];
    case "professional": return PROFESSIONAL[variant % PROFESSIONAL.length];
    case "clean": return CLEAN[variant % CLEAN.length];
    default: return { gradient, glass, neon, ribbon, signature }[border];
  }
}
