/** Low-level canvas helpers shared by every design. All sizes are in the caller's user units. */
export type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];
export interface Box { x: number; y: number; w: number; h: number }
export interface FontSpec { family: string; weight?: number; style?: "normal" | "italic" }

export const TAU = Math.PI * 2;
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Deterministic random numbers, so a design looks identical in preview and export. */
export function rng(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(next, {
    range: (a: number, b: number) => a + next() * (b - a),
    pick: <T,>(list: readonly T[]) => list[Math.floor(next() * list.length)],
  });
}

/* ---------- colour ---------- */
function toRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = parseInt(f, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const alpha = (hex: string, a: number) => {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
export function mix(a: string, b: string, t: number): string {
  const x = toRgb(a);
  const y = toRgb(b);
  return "#" + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, "0")).join("");
}
export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Black or white, whichever reads better on the given colour. */
export const readable = (bg: string, dark = "#141114", light = "#ffffff") => (luminance(bg) > 0.36 ? dark : light);

type Stops = [number, string][];
export function lin(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: Stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
export function radial(ctx: Ctx, x: number, y: number, r0: number, r1: number, stops: Stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

/* ---------- state ---------- */
export function group(ctx: Ctx, fn: () => void) {
  ctx.save();
  fn();
  ctx.restore();
}
/** Translate / rotate / scale around a point, then draw with that point as the origin. */
export function at(ctx: Ctx, x: number, y: number, deg: number, fn: () => void, sx = 1, sy = sx) {
  group(ctx, () => {
    ctx.translate(x, y);
    if (deg) ctx.rotate(rad(deg));
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    fn();
  });
}
/** Canvas shadows ignore the transform; this scales them so exports match previews. */
export function shadow(ctx: Ctx, blur: number, color: string, dx: number, dy: number, fn: () => void) {
  const m = ctx.getTransform();
  const k = Math.hypot(m.a, m.b);
  group(ctx, () => {
    ctx.shadowBlur = blur * k;
    ctx.shadowColor = color;
    ctx.shadowOffsetX = dx * k;
    ctx.shadowOffsetY = dy * k;
    fn();
  });
}
export function fill(ctx: Ctx, style: string | CanvasGradient, path?: () => void) {
  if (path) { ctx.beginPath(); path(); }
  ctx.fillStyle = style;
  ctx.fill();
}
export function stroke(ctx: Ctx, style: string | CanvasGradient, width: number, path?: () => void) {
  if (path) { ctx.beginPath(); path(); }
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.stroke();
}
export function fillBox(ctx: Ctx, b: Box, style: string | CanvasGradient) {
  ctx.fillStyle = style;
  ctx.fillRect(b.x, b.y, b.w, b.h);
}

/* ---------- text ---------- */
/** System fallbacks keep names in any script readable. */
const FALLBACK = `"Battambang","Noto Sans Khmer","Khmer UI","Leelawadee UI","Segoe UI","Noto Sans",system-ui,sans-serif`;
export const fontString = (f: FontSpec, size: number) =>
  `${f.style ?? "normal"} ${f.weight ?? 400} ${size}px "${f.family}",${FALLBACK}`;

export interface TextOpts {
  font: FontSpec;
  size: number;
  color: string | CanvasGradient;
  align?: CanvasTextAlign;
  /** Shrinks the text until it fits. */
  max?: number;
  /** Letter spacing in em. */
  ls?: number;
  rotate?: number;
  baseline?: "alphabetic" | "mid";
  stroke?: { color: string; width: number };
}

function setType(ctx: Ctx, font: FontSpec, size: number, ls = 0) {
  ctx.font = fontString(font, size);
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${(ls * size).toFixed(3)}px`;
}
export function measure(ctx: Ctx, str: string, font: FontSpec, size: number, ls = 0) {
  let w = 0;
  group(ctx, () => { setType(ctx, font, size, ls); w = ctx.measureText(str).width; });
  return w;
}
/** Height of a digit as a share of the font size. */
export function digitHeight(ctx: Ctx, font: FontSpec) {
  let h = 0;
  group(ctx, () => { setType(ctx, font, 200); h = ctx.measureText("8").actualBoundingBoxAscent / 200; });
  return h || 0.7;
}

/** Draws one line and returns the size that was used. */
export function text(ctx: Ctx, str: string, x: number, y: number, o: TextOpts): number {
  if (!str) return o.size;
  let size = o.size;
  if (o.max) {
    const w = measure(ctx, str, o.font, size, o.ls);
    if (w > o.max) size *= o.max / w;
  }
  group(ctx, () => {
    ctx.translate(x, y);
    if (o.rotate) ctx.rotate(rad(o.rotate));
    setType(ctx, o.font, size, o.ls);
    ctx.textAlign = "left";
    const m = ctx.measureText(str);
    const w = m.width - (o.ls ?? 0) * size;
    const dx = o.align === "center" ? -w / 2 : o.align === "right" ? -w : 0;
    const dy = o.baseline === "mid" ? (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 : 0;
    if (o.stroke) {
      ctx.lineJoin = "round";
      ctx.strokeStyle = o.stroke.color;
      ctx.lineWidth = o.stroke.width;
      ctx.strokeText(str, dx, dy);
    }
    ctx.fillStyle = o.color;
    ctx.fillText(str, dx, dy);
  });
  return size;
}

function graphemes(word: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word)].map((s) => s.segment);
  }
  return [...word];
}
function wrap(ctx: Ctx, str: string, width: number): string[] {
  const lines: string[] = [];
  for (const raw of str.split("\n")) {
    let line = "";
    for (const word of raw.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= width) { line = next; continue; }
      if (line) lines.push(line);
      line = "";
      if (ctx.measureText(word).width <= width) { line = word; continue; }
      for (const g of graphemes(word)) {
        if (line && ctx.measureText(line + g).width > width) { lines.push(line); line = ""; }
        line += g;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

export interface ParaOpts extends Omit<TextOpts, "max" | "baseline" | "rotate"> {
  width: number;
  /** Shrinks until the text fits in this many lines. */
  lines?: number;
  lh?: number;
  /** Which part of the block sits on y. */
  anchor?: "top" | "middle" | "bottom";
}
/** Wrapped text block. Returns the height it takes. */
export function para(ctx: Ctx, str: string, x: number, y: number, o: ParaOpts): number {
  if (!str.trim()) return 0;
  let size = o.size;
  let rows: string[] = [];
  const longest = str.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");
  group(ctx, () => {
    for (let i = 0; i < 30; i++) {
      setType(ctx, o.font, size, o.ls);
      rows = wrap(ctx, str, o.width);
      const fits = rows.length <= (o.lines ?? 99) && (ctx.measureText(longest).width <= o.width || size < o.size * 0.45);
      if (fits) break;
      size *= 0.94;
    }
  });
  const lh = size * (o.lh ?? 1.25);
  const height = lh * rows.length;
  const top = o.anchor === "bottom" ? y - height : o.anchor === "middle" ? y - height / 2 : y;
  rows.forEach((row, i) => text(ctx, row, x, top + lh * i + lh / 2 + size * 0.34, { ...o, size, max: undefined }));
  return height;
}

/**
 * Countdown digits in fixed-width cells so nothing jitters as seconds change.
 * (x, y) is the centre of the group unless align says otherwise. Returns the width.
 */
export function digits(ctx: Ctx, str: string, x: number, y: number, o: TextOpts & { sep?: number }): number {
  let total = 0;
  group(ctx, () => {
    let size = o.size;
    const cells = () => {
      setType(ctx, o.font, size);
      const cell = Math.max(..."0123456789".split("").map((d) => ctx.measureText(d).width)) * (1 + (o.ls ?? 0));
      const list = [...str].map((c) => (/\d/.test(c) ? cell : c === " " ? cell * 0.35 : cell * (o.sep ?? 0.5)));
      return { list, sum: list.reduce((a, b) => a + b, 0) };
    };
    let c = cells();
    if (o.max && c.sum > o.max) { size *= o.max / c.sum; c = cells(); }
    total = c.sum;
    const mid = ctx.measureText("8").actualBoundingBoxAscent / 2;
    ctx.translate(x, y);
    if (o.rotate) ctx.rotate(rad(o.rotate));
    ctx.textAlign = "center";
    let cx = o.align === "left" ? 0 : o.align === "right" ? -c.sum : -c.sum / 2;
    [...str].forEach((ch, i) => {
      const px = cx + c.list[i] / 2;
      const py = o.baseline === "alphabetic" ? 0 : ch === ":" ? mid * 0.86 : mid;
      if (o.stroke) {
        ctx.lineJoin = "round";
        ctx.strokeStyle = o.stroke.color;
        ctx.lineWidth = o.stroke.width;
        ctx.strokeText(ch, px, py);
      }
      ctx.fillStyle = o.color;
      ctx.fillText(ch, px, py);
      cx += c.list[i];
    });
  });
  return total;
}

/** Text on a circle. `deg` is the middle of the text: -90 is the top, 90 the bottom. */
export function arcText(
  ctx: Ctx, str: string, cx: number, cy: number, r: number, deg: number,
  o: TextOpts & { inside?: boolean; maxDeg?: number },
) {
  if (!str) return;
  group(ctx, () => {
    let size = o.size;
    const limit = rad(o.maxDeg ?? 150) * r;
    const chars = graphemes(str);
    const widths = () => {
      setType(ctx, o.font, size);
      return chars.map((c) => ctx.measureText(c).width + (o.ls ?? 0) * size);
    };
    let w = widths();
    let sum = w.reduce((a, b) => a + b, 0);
    if (sum > limit) { size *= limit / sum; w = widths(); sum = w.reduce((a, b) => a + b, 0); }
    const dir = o.inside ? -1 : 1;
    let a = rad(deg) - (dir * sum) / r / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = o.color;
    chars.forEach((ch, i) => {
      a += (dir * w[i]) / r / 2;
      group(ctx, () => {
        ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.rotate(a + (dir * Math.PI) / 2);
        ctx.fillText(ch, 0, size * 0.34);
      });
      a += (dir * w[i]) / r / 2;
    });
  });
}
