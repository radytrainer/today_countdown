import { type Ctx, TAU, clamp, rad, rng } from "./draw/core";
import { heart } from "./draw/shapes";

/* Short animations that play over a countdown when its minute or hour changes. */

export const EFFECTS = [
  { id: "butterflies", label: "Butterflies" },
  { id: "stars", label: "Dark sky and stars" },
  { id: "fireworks", label: "Fireworks" },
  { id: "snow", label: "Snow" },
  { id: "rain", label: "Rain" },
  { id: "smoke", label: "Smoke" },
  { id: "lightning", label: "Lightning" },
  { id: "spotlights", label: "Flashlights" },
  { id: "lanterns", label: "Sky lanterns" },
  { id: "petals", label: "Petals" },
  { id: "fireflies", label: "Fireflies" },
  { id: "hearts", label: "Hearts" },
  { id: "confetti", label: "Confetti" },
] as const;
export type EffectId = (typeof EFFECTS)[number]["id"];
export type EffectChoice = "auto" | "off" | EffectId;
export type Moment = "minute" | "hour" | "midnight";
export const SECONDS: Record<Moment, number> = { minute: 8, hour: 15, midnight: 30 };

/** What suits each theme. They take turns, minute by minute. */
const SUITS: Record<string, readonly EffectId[]> = {
  "2027-single": ["butterflies", "smoke", "fireflies"],
  "2027-couple": ["butterflies", "hearts", "lanterns"],
  "2027-broken-heart": ["rain", "lightning", "butterflies"],
  "2027-long-distance": ["stars", "fireflies", "lanterns"],
  "2027-crush": ["petals", "hearts", "butterflies"],
  "2027-fall-in-love": ["petals", "hearts", "butterflies"],
  "2027-love-alone": ["stars", "smoke", "fireflies"],
  "2027-family": ["butterflies", "lanterns", "smoke"],
  "2027-friend": ["fireworks", "confetti", "spotlights"],
  "2027-in-relationship": ["hearts", "butterflies", "lanterns"],
  "theme-single": ["smoke", "butterflies", "snow"],
  "theme-couple": ["stars", "lanterns", "hearts"],
  "theme-broken-heart": ["rain", "lightning", "smoke"],
  "theme-fall-in-love": ["hearts", "petals", "butterflies"],
  "theme-province-map": ["hearts", "butterflies", "petals"],
  "theme-in-relationship": ["lanterns", "hearts", "butterflies"],
};
const PLACES: readonly EffectId[] = ["butterflies", "petals", "smoke", "lanterns", "rain", "fireflies", "stars"];

/** Which one to play. `turn` counts up, so the automatic choice keeps changing. */
export function pickEffect(choice: EffectChoice, themeId: string, moment: Moment, turn: number): EffectId | null {
  if (choice === "off") return null;
  if (moment === "midnight") return "fireworks";
  if (choice !== "auto") return choice;
  if (moment === "hour") return "fireworks";
  const list = SUITS[themeId] ?? PLACES;
  // Provinces do not all start with the same one
  const from = SUITS[themeId] ? 0 : [...themeId].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return list[(from + turn) % list.length];
}

/** Paints one frame, `t` seconds after the start. */
type Frame = (c: Ctx, t: number) => void;
interface Stage { w: number; h: number; /** One thousandth of the short side. */ u: number; r: ReturnType<typeof rng>; big: boolean; secs: number }

/** A small picture drawn once and stamped many times, which is far cheaper than a gradient per particle. */
function stamp(w: number, h: number, paint: (c: Ctx) => void): HTMLCanvasElement {
  const el = document.createElement("canvas");
  el.width = Math.max(1, Math.ceil(w));
  el.height = Math.max(1, Math.ceil(h));
  const c = el.getContext("2d");
  if (c) paint(c);
  return el;
}
const dot = (rgb: string, core = 0.12) => stamp(64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(core, `rgba(${rgb},.9)`);
  g.addColorStop(core + 0.18, `rgba(${rgb},.3)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
});
const put = (c: Ctx, el: HTMLCanvasElement, x: number, y: number, r: number, a = 1) => { c.globalAlpha = clamp(a, 0, 1); c.drawImage(el, x - r, y - r, r * 2, r * 2); };
/** Darkens the edges more than the middle, so the numbers stay easy to read. */
const veil = (c: Ctx, s: Stage, rgb: string, a: number) => {
  const g = c.createRadialGradient(s.w / 2, s.h / 2, Math.min(s.w, s.h) * 0.2, s.w / 2, s.h / 2, Math.hypot(s.w, s.h) / 2);
  g.addColorStop(0, `rgba(${rgb},${a * 0.5})`);
  g.addColorStop(1, `rgba(${rgb},${a})`);
  c.globalAlpha = 1;
  c.fillStyle = g;
  c.fillRect(0, 0, s.w, s.h);
};
const many = <T,>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
const wrap = (v: number, size: number) => ((v % size) + size) % size;

type Curve = [number, number, number, number, number, number];
interface Kind { root: string; mid: string; edge: string; spots: string; band: number; tail?: boolean }
/** Blue morpho, common tiger, golden birdwing, emerald swallowtail and a pale emigrant. */
const KINDS: Kind[] = [
  { root: "#0b3f9e", mid: "#2f9bff", edge: "#0a0d1c", spots: "#e8f4ff", band: 40 },
  { root: "#a8420c", mid: "#ff9a2b", edge: "#190d08", spots: "#fff6e6", band: 40 },
  { root: "#7a5a06", mid: "#ffd335", edge: "#14110a", spots: "#ffe88a", band: 52 },
  { root: "#07483f", mid: "#27cfa0", edge: "#07110f", spots: "#c9fff0", band: 46, tail: true },
  { root: "#c9b04a", mid: "#fff6bf", edge: "#5d4a1c", spots: "#fffdf0", band: 14 },
];
const FORE: Curve[] = [[34, -86, 126, -176, 212, -168], [240, -164, 236, -132, 220, -100], [204, -66, 196, -30, 168, 4], [112, 24, 46, 18, 0, 10]];
const HIND: Curve[] = [[50, 2, 122, 6, 160, 26], [188, 58, 174, 108, 142, 140], [112, 168, 70, 160, 44, 130], [18, 94, 4, 50, 0, 14]];
const TAILED: Curve[] = [[50, 2, 122, 6, 160, 26], [186, 58, 172, 104, 138, 134], [128, 150, 142, 186, 134, 208], [122, 218, 110, 176, 100, 146], [76, 150, 58, 146, 44, 130], [18, 94, 4, 50, 0, 14]];

/** The right half of a butterfly, painted once: two wings with veins, scales, a dark margin and spots. */
function wing(k: Kind, r: Stage["r"]): HTMLCanvasElement {
  return stamp(256, 412, (c) => {
    c.translate(4, 186);
    const one = (from: [number, number], curves: Curve[], outer: [number, number], cell: [number, number], reach: number) => {
      const path = () => { c.beginPath(); c.moveTo(...from); for (const q of curves) c.bezierCurveTo(...q); c.closePath(); };
      // Points along the outer edge, for the veins and the spots
      const rim: [number, number][] = [];
      curves.forEach((q, i) => {
        if (i < outer[0] || i > outer[1]) return;
        const [ax, ay] = i ? [curves[i - 1][4], curves[i - 1][5]] : from;
        for (let j = 0; j < 5; j++) { const t = j / 5, m = 1 - t; rim.push([m ** 3 * ax + 3 * m * m * t * q[0] + 3 * m * t * t * q[2] + t ** 3 * q[4], m ** 3 * ay + 3 * m * m * t * q[1] + 3 * m * t * t * q[3] + t ** 3 * q[5]]); }
      });
      c.save();
      path();
      const g = c.createRadialGradient(from[0], from[1], 4, from[0], from[1], reach);
      g.addColorStop(0, k.root);
      g.addColorStop(0.38, k.mid);
      g.addColorStop(0.72, k.mid);
      g.addColorStop(1, k.edge);
      c.fillStyle = g;
      c.fill();
      c.clip();
      // Scales: thousands of fine hairs running outward
      for (let i = 0; i < 1500; i++) {
        const p = r.pick(rim), q = r() ** 0.6, x = p[0] * q + r.range(-16, 16), y = p[1] * q + r.range(-16, 16), l = r.range(4, 11), a = Math.atan2(y, x);
        c.strokeStyle = i % 2 ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.10)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        c.stroke();
      }
      // Dark margin that melts into the colour
      c.strokeStyle = k.edge;
      for (const [w, a] of [[1.7, 0.2], [1.3, 0.35], [0.9, 0.95]]) { c.globalAlpha = a; c.lineWidth = k.band * w; path(); c.stroke(); }
      c.globalAlpha = 0.8;
      c.lineWidth = 2;
      for (const [x, y] of rim) { c.beginPath(); c.moveTo(...cell); c.quadraticCurveTo((cell[0] + x) / 2 + y * 0.06, (cell[1] + y) / 2 - x * 0.05, x, y); c.stroke(); }
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(...from);
      c.quadraticCurveTo(cell[0] * 0.3, cell[1] * 0.9, ...cell);
      c.quadraticCurveTo(cell[0] * 0.8, cell[1] * 0.3, ...from);
      c.stroke();
      c.globalAlpha = 0.95;
      c.fillStyle = k.spots;
      rim.forEach(([x, y], i) => { const n = Math.hypot(x, y), q = 1 - (k.band * 0.3) / n; c.beginPath(); c.ellipse(x * q, y * q, k.band * (i % 2 ? 0.075 : 0.12), k.band * 0.07, Math.atan2(y, x), 0, TAU); c.fill(); });
      // Light glancing off the wing
      const shine = c.createLinearGradient(20, -120, 170, 60);
      shine.addColorStop(0.25, "rgba(255,255,255,0)");
      shine.addColorStop(0.45, "rgba(255,255,255,.28)");
      shine.addColorStop(0.62, "rgba(255,255,255,0)");
      c.globalAlpha = 1;
      c.fillStyle = shine;
      c.fillRect(0, -190, 260, 420);
      c.restore();
    };
    one([0, 6], k.tail ? TAILED : HIND, k.tail ? [1, 3] : [1, 2], [66, 52], 190);
    // The front wing throws a little shade on the back one
    c.save();
    c.shadowColor = "rgba(0,0,0,.5)";
    c.shadowBlur = 9;
    c.shadowOffsetY = 4;
    c.fillStyle = k.edge;
    c.beginPath();
    c.moveTo(0, -8);
    for (const q of FORE) c.bezierCurveTo(...q);
    c.fill();
    c.restore();
    one([0, -8], FORE, [1, 2], [92, -66], 262);
  });
}
const torso = (k: Kind) => stamp(120, 260, (c) => {
  c.translate(60, 110);
  c.strokeStyle = "#1a120e";
  c.lineCap = "round";
  c.lineWidth = 2.4;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 3, -44); c.quadraticCurveTo(s * 12, -78, s * 36, -98); c.stroke(); c.fillStyle = "#1a120e"; c.beginPath(); c.ellipse(s * 38, -100, 5, 3, -s * 0.7, 0, TAU); c.fill(); }
  const g = c.createLinearGradient(-13, 0, 13, 0);
  g.addColorStop(0, "#120c0a");
  g.addColorStop(0.42, "#6b5040");
  g.addColorStop(1, "#0d0807");
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 54, 8, 52, 0, 0, TAU);
  c.ellipse(0, -8, 12.5, 26, 0, 0, TAU);
  c.ellipse(0, -39, 9, 9, 0, 0, TAU);
  c.fill();
  c.strokeStyle = "rgba(0,0,0,.45)";
  for (let y = 24; y < 100; y += 9) { c.beginPath(); c.moveTo(-8, y); c.quadraticCurveTo(0, y + 4, 8, y); c.stroke(); }
  c.lineWidth = 1.2;
  for (let i = 0; i < 70; i++) { const a = i * 2.4, q = 5 + (i % 9); c.strokeStyle = i % 3 ? "rgba(210,180,150,.4)" : k.mid; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(Math.cos(a) * q * 0.7, -8 + Math.sin(a) * q * 1.6); c.lineTo(Math.cos(a) * q * 1.15, -4 + Math.sin(a) * q * 1.9); c.stroke(); }
});
let specimens: { wing: HTMLCanvasElement; shade: HTMLCanvasElement; body: HTMLCanvasElement }[] | null = null;
const collection = () => (specimens ??= KINDS.map((k) => {
  const front = wing(k, rng(7));
  // The same wing in shadow, for when it turns away from the light
  const shade = stamp(front.width, front.height, (c) => { c.drawImage(front, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(8,6,20,.62)"; c.fillRect(0, 0, front.width, front.height); });
  return { wing: front, shade, body: torso(k) };
}));

/** Butterflies that flutter, glide and wander across. Wings turn in depth around the body. */
function butterflies({ w, h, u, r, big, secs }: Stage): Frame {
  const kinds = collection();
  const all = many(big ? 30 : 16, (i) => {
    const z = r() ** 1.5, dir = r() < 0.5 ? -1 : 1;
    return { k: kinds[i % kinds.length], z, dir, s: u * (20 + z * 34), from: r.range(-0.3, 0.55), pace: r.range(0.55, 0.95) * (big ? 1.5 : 1), y: h * r.range(0.12, 0.88), a: r() * TAU, b: r() * TAU, v: r.range(0.5, 0.9), beat: r.range(3.4, 5) * (1.25 - z * 0.35), roll: r.range(-0.3, 0.3) };
  }).sort((a, b) => a.z - b.z);
  type B = (typeof all)[number];
  // Turned one way, then drawn back a little: the wandering line of a real butterfly
  const place = (p: B, t: number): [number, number] => {
    const go = p.from + (t / secs) * p.pace, x = (go * 1.2 - 0.1) * w + Math.sin(t * p.v * 1.7 + p.a) * u * 80;
    return [p.dir > 0 ? x : w - x, p.y + Math.sin(t * p.v * 1.3 + p.b) * u * 120 + Math.sin(t * p.v * 3.1 + p.a) * u * 34 - t * u * 9];
  };
  return (c, t) => {
    for (const p of all) {
      const [x, y] = place(p, t), [nx, ny] = place(p, t + 0.12);
      if (x < -p.s * 2 || x > w + p.s * 2) continue;
      // Bursts of beats with short glides between them
      const glide = clamp(Math.sin(t * p.v * 2.2 + p.b) * 2.4 - 1.1, 0, 1);
      const beat = Math.sin(t * p.beat * TAU + p.a);
      const up = (0.5 + beat * 0.82) * (1 - glide) + 0.22 * glide;
      const lean = clamp((nx - x) / (u * 26), -1, 1) * 0.85 + clamp((ny - y) / (u * 40), -0.4, 0.4) * Math.sign(nx - x);
      const q = p.s / 215;
      c.save();
      c.translate(x, y - beat * p.s * 0.09 * (1 - glide));
      c.rotate(lean);
      c.scale(q, q * 0.92);
      c.globalAlpha = 0.86 + p.z * 0.14;
      for (const side of [-1, 1]) {
        const angle = up + side * p.roll, across = Math.max(0.05, Math.cos(angle));
        c.save();
        c.transform(side * across, -Math.sin(angle) * 0.42, 0, 1, side * 5, 0);
        c.drawImage(p.k.wing, -4, -186);
        const dark = clamp((side > 0 ? 0 : 0.14) + Math.sin(angle) * 0.42, 0, 0.7);
        const a = c.globalAlpha;
        c.globalAlpha = a * dark;
        c.drawImage(p.k.shade, -4, -186);
        c.restore();
      }
      c.drawImage(p.k.body, -60, -110);
      c.restore();
    }
  };
}

function stars(s: Stage): Frame {
  const { w, h, u, r, big, secs } = s;
  const white = dot("255,255,255"), blue = dot("170,200,255"), gold = dot("255,226,170");
  const all = many(big ? 420 : 280, () => ({ x: r() * w, y: r() ** 1.25 * h, r: u * (5 + r() ** 4 * 26), at: r() * TAU, v: r.range(1.2, 3.4), el: r.pick([white, white, blue, gold]), rise: r.range(0, 1.6) }));
  const falls = many(big ? 9 : 4, (i) => ({ t: 1.4 + i * ((secs - 3.4) / (big ? 9 : 4)) + r() * 0.5, x: w * r.range(0.3, 1.05), y: h * r.range(0, 0.32), len: Math.max(w, h) * r.range(0.3, 0.5), a: rad(r.range(150, 164)) }));
  return (c, t) => {
    veil(c, s, "4,6,28", 0.72);
    c.globalCompositeOperation = "lighter";
    for (const p of all) put(c, p.el, p.x, p.y, p.r, clamp(t - p.rise, 0, 1) * (0.55 + 0.45 * Math.sin(t * p.v + p.at)));
    for (const f of falls) {
      const k = (t - f.t) / 0.95;
      if (k < 0 || k > 1) continue;
      const dx = Math.cos(f.a), dy = Math.sin(f.a), head = k * f.len, tail = Math.max(0, head - f.len * 0.42);
      const g = c.createLinearGradient(f.x + dx * tail, f.y + dy * tail, f.x + dx * head, f.y + dy * head);
      g.addColorStop(0, "rgba(180,210,255,0)");
      g.addColorStop(1, "rgba(255,255,255,.95)");
      c.globalAlpha = Math.sin(k * Math.PI);
      c.strokeStyle = g;
      c.lineWidth = u * 4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(f.x + dx * tail, f.y + dy * tail);
      c.lineTo(f.x + dx * head, f.y + dy * head);
      c.stroke();
      put(c, white, f.x + dx * head, f.y + dy * head, u * 22, Math.sin(k * Math.PI));
    }
  };
}

const SPARKS = ["255,206,92", "255,92,118", "120,220,255", "150,255,170", "214,150,255", "255,150,70"];
function fireworks(s: Stage): Frame {
  const { w, h, u, r, big, secs } = s;
  const n = Math.round(secs * (big ? 2.1 : 1.6));
  const glows = Object.fromEntries(SPARKS.map((rgb) => [rgb, dot(rgb, 0.05)]));
  const shells = many(n, (i) => {
    const willow = r() < 0.28, count = Math.round(r.range(60, 90));
    return { t: (i / n) * (secs - 3.2) + r() * 0.25, x: w * r.range(0.12, 0.88), y: h * r.range(0.12, 0.44), rgb: willow ? SPARKS[0] : r.pick(SPARKS), rgb2: r.pick(SPARKS), willow,
      sparks: many(count, (j) => { const a = (j / count) * TAU + r() * 0.1, v = u * (j % 3 ? r.range(520, 680) : r.range(220, 460)) * (willow ? 0.72 : 1); return { x: Math.cos(a) * v, y: Math.sin(a) * v }; }) };
  });
  const RISE = 0.85;
  return (c, t) => {
    veil(c, s, "6,6,26", 0.62);
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    for (const f of shells) {
      const up = (t - f.t) / RISE;
      if (up < 0) continue;
      if (up < 1) {
        const ease = 1 - (1 - up) ** 2, y = h + (f.y - h) * ease;
        c.globalAlpha = 0.9;
        c.strokeStyle = "rgba(255,226,170,.7)";
        c.lineWidth = u * 3;
        c.beginPath();
        c.moveTo(f.x, y);
        c.lineTo(f.x, y + u * 90 * (1 - up));
        c.stroke();
        put(c, glows[SPARKS[0]], f.x, y, u * 14);
        continue;
      }
      const age = t - f.t - RISE, life = f.willow ? 2.5 : 1.8;
      if (age > life) continue;
      const fade = (1 - age / life) ** 1.3;
      if (age < 0.35) put(c, glows[f.rgb], f.x, f.y, u * 330, (1 - age / 0.35) * 0.5);
      const drag = f.willow ? 1.7 : 2.3, fall = u * (f.willow ? 95 : 60);
      const reach = (q: number) => (1 - Math.exp(-drag * q)) / drag;
      const now = reach(age), before = reach(Math.max(0, age - (f.willow ? 0.3 : 0.12))), g1 = fall * age ** 2, g0 = fall * Math.max(0, age - 0.12) ** 2;
      // One path per colour keeps hundreds of sparks cheap
      [f.rgb, f.rgb2].forEach((rgb, half) => {
        c.globalAlpha = fade;
        c.strokeStyle = `rgb(${rgb})`;
        c.lineWidth = u * (5.5 * fade + 2);
        c.beginPath();
        f.sparks.forEach((p, i) => { if ((i % 3 === 0 ? 1 : 0) !== half) return; c.moveTo(f.x + p.x * before, f.y + p.y * before + g0); c.lineTo(f.x + p.x * now, f.y + p.y * now + g1); });
        c.stroke();
      });
      f.sparks.forEach((p, i) => { put(c, glows[i % 3 ? f.rgb : f.rgb2], f.x + p.x * now, f.y + p.y * now + g1, u * 20 * Math.min(1, 0.25 + age * 3), fade * (0.6 + 0.4 * Math.sin(t * 22 + i))); });
    }
  };
}

/** One ice crystal: six equal arms with side branches. No two seeds look the same. */
const crystal = (r: Stage["r"], blur: number) => stamp(160, 160, (c) => {
  const twigs = many(r.pick([3, 4, 5]), (i) => ({ at: 20 + i * r.range(9, 13), l: r.range(9, 24) * (1 - i * 0.13) })), heart6 = r.range(9, 17), plate = r() < 0.5;
  c.translate(80, 80);
  if (blur) c.filter = `blur(${blur}px)`;
  c.lineCap = c.lineJoin = "round";
  c.shadowColor = "rgba(70,120,210,.75)";
  c.shadowBlur = 5;
  c.strokeStyle = "#ffffff";
  c.fillStyle = "rgba(235,246,255,.55)";
  const hex = (q: number, turn = 0) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + turn; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, p = (d: number, off: number, l: number): [number, number] => [Math.cos(a) * d + Math.cos(a + off) * l, Math.sin(a) * d + Math.sin(a + off) * l];
    c.moveTo(0, 0);
    c.lineTo(Math.cos(a) * 68, Math.sin(a) * 68);
    for (const b of twigs) for (const s of [-1, 1]) { c.moveTo(Math.cos(a) * b.at, Math.sin(a) * b.at); c.lineTo(...p(b.at, s * (TAU / 6), b.l)); }
  }
  c.lineWidth = 3.4;
  c.stroke();
  c.lineWidth = 2.4;
  hex(heart6);
  c.fill();
  c.stroke();
  if (plate) { hex(heart6 * 1.9, TAU / 12); c.stroke(); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.save(); c.translate(Math.cos(a) * 68, Math.sin(a) * 68); c.rotate(a); c.beginPath(); c.moveTo(7, 0); c.lineTo(0, 4); c.lineTo(-7, 0); c.lineTo(0, -4); c.closePath(); c.fillStyle = "#ffffff"; c.fill(); c.restore(); }
});

/** Large ice crystals turning in the wind, powder behind them, a few out of focus in front, and snow settling along the foot. */
function snow(s: Stage): Frame {
  const { w, h, u, r, big, secs } = s;
  const area = clamp((w * h) / (u * u * 1.4e6), 1, 1.8);
  const sharp = many(6, () => crystal(r, 0)), near = many(3, () => crystal(r, 5)), powder = dot("255,255,255", 0.3);
  const dust = many(Math.round((big ? 200 : 130) * area), () => ({ x: r() * w, y: r() * h, r: u * r.range(2, 5), v: u * r.range(50, 120), at: r() * TAU, a: r.range(0.45, 0.95) }));
  const flakes = many(Math.round((big ? 110 : 70) * area), (i) => {
    const front = i % 11 === 0, z = front ? 1 : r();
    return { el: r.pick(front ? near : sharp), x: r() * w, y: r() * h, r: u * (front ? r.range(26, 38) : 7 + z * 13), v: u * (front ? r.range(230, 300) : 70 + z * 110), sway: u * r.range(16, 60), at: r() * TAU, k: r.range(0.5, 1.1), spin: r.range(-0.7, 0.7), flip: r.range(0.5, 1.3), a: front ? 0.42 : 0.72 + z * 0.28, z };
  }).sort((a, b) => a.z - b.z);
  const bumps = many(4, (i) => ({ a: r() * TAU, k: (i + 1) * r.range(0.8, 1.3), s: 1 / (i + 1) }));
  // How far the wind has carried things: steady, with gusts
  const wind = (t: number) => u * (34 * t + 46 * Math.sin(t * 0.7) + 18 * Math.sin(t * 1.9));
  return (c, t) => {
    veil(c, s, "18,34,78", 0.34);
    for (const f of dust) put(c, powder, wrap(f.x + wind(t) * 0.6 + Math.sin(t + f.at) * u * 14, w + 40 * u) - 20 * u, wrap(f.y + f.v * t, h + 40 * u) - 20 * u, f.r, f.a);
    // The snow bank grows while it falls
    const deep = u * 26 * clamp(t / (secs * 0.75), 0, 1);
    const top = (x: number) => h - deep * (0.62 + bumps.reduce((n, b) => n + Math.sin((x / w) * TAU * b.k + b.a) * b.s, 0) * 0.17);
    c.globalAlpha = 1;
    const g = c.createLinearGradient(0, h - deep, 0, h);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#b9d0f2");
    c.fillStyle = g;
    c.shadowColor = "rgba(255,255,255,.8)";
    c.shadowBlur = 10 * u;
    c.beginPath();
    c.moveTo(0, h + 2);
    for (let i = 0; i <= 60; i++) c.lineTo((i / 60) * w, top((i / 60) * w));
    c.lineTo(w, h + 2);
    c.fill();
    c.shadowBlur = 0;
    for (const f of flakes) {
      const m = f.r * 1.2, x = wrap(f.x + wind(t) * (0.6 + f.z * 0.7) + Math.sin(t * f.k + f.at) * f.sway, w + m * 2) - m, y = wrap(f.y + f.v * t, h + m * 2) - m;
      c.save();
      c.globalAlpha = f.a;
      c.translate(x, y);
      c.rotate(f.at + t * f.spin);
      // Tilts as it tumbles, never quite edge-on
      c.scale(1, 0.62 + 0.38 * Math.cos(t * f.flip + f.at));
      c.drawImage(f.el, -f.r, -f.r, f.r * 2, f.r * 2);
      c.restore();
    }
  };
}

function drops({ w, h, u, r }: Stage, n: number) {
  const area = clamp((w * h) / (u * u * 1.4e6), 1, 1.8), lean = 0.16;
  const near = many(Math.round(n * area), () => ({ x: r() * (w * 1.3), y: r() * h, l: u * r.range(20, 44), v: u * r.range(1500, 2300) }));
  const rings = many(Math.round(n * 0.22 * area), () => ({ x: r() * w, y: h * r.range(0.86, 0.995), at: r(), every: r.range(0.6, 1.1), s: u * r.range(6, 15) }));
  return (c: Ctx, t: number) => {
    c.strokeStyle = "#d8e6ff";
    c.lineCap = "round";
    [0, 1].forEach((layer) => {
      c.globalAlpha = layer ? 0.55 : 0.3;
      c.lineWidth = u * (layer ? 1.7 : 1.1);
      c.beginPath();
      near.forEach((d, i) => { if (i % 2 !== layer) return; const y = wrap(d.y + d.v * t, h + d.l) , x = wrap(d.x - (d.v * t) * lean, w * 1.3) ; c.moveTo(x, y - d.l); c.lineTo(x - d.l * lean, y); });
      c.stroke();
    });
    c.lineWidth = u * 1.2;
    for (const g of rings) { const k = wrap(t / g.every + g.at, 1); c.globalAlpha = (1 - k) * 0.5; c.beginPath(); c.ellipse(g.x, g.y, g.s * k, g.s * k * 0.32, 0, 0, TAU); c.stroke(); }
  };
}
function rain(s: Stage): Frame {
  const fall = drops(s, s.big ? 500 : 330);
  return (c, t) => { veil(c, s, "14,22,44", 0.5); fall(c, t); };
}

let wisps: HTMLCanvasElement[] | null = null;
/** Smoke made from folded noise, so it has the threads and curls of the real thing. Made once, takes a few dozen milliseconds. */
const smokeStamps = () => (wisps ??= many(4, (n) => {
  const N = 176, r = rng(41 + n * 17), grid = many(33 * 33, () => r());
  const noise = (x: number, y: number) => {
    const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy);
    const v = (i: number, j: number) => grid[wrap(i, 33) + wrap(j, 33) * 33];
    const p = v(X, Y) + (v(X + 1, Y) - v(X, Y)) * a, q = v(X, Y + 1) + (v(X + 1, Y + 1) - v(X, Y + 1)) * a;
    return p + (q - p) * b;
  };
  const cloud = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;
  return stamp(N, N, (c) => {
    const img = c.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = i / N, y = j / N, d = Math.hypot(x - 0.5, y - 0.5) * 2;
      if (d >= 1) continue;
      const wx = cloud(x * 4 + 3, y * 4 + 9) - 0.5, wy = cloud(x * 4 + 17, y * 4 + 1) - 0.5;
      const body = cloud(x * 2.6 + wx * 2.6, y * 2.6 + wy * 2.6), thread = 1 - Math.abs(2 * cloud(x * 2.4 + wx * 3.4 + 7, y * 2.4 + wy * 3.4 + 5) - 1) * 1.7;
      const a = clamp((body - 0.3) * 2.3, 0, 1) * 0.72 + clamp(thread, 0, 1) * 0.3 * body;
      const edge = 1 - d * d, tone = 150 + 102 * clamp(body * 2.4 - 0.75 + wy * 1.4, 0, 1), o = (i + j * N) * 4;
      img.data[o] = tone; img.data[o + 1] = tone + 2; img.data[o + 2] = tone + 7;
      img.data[o + 3] = 255 * a * edge * edge;
    }
    c.putImageData(img, 0, 0);
  });
}));

/** Smoke curling up from below and spreading as it thins. */
function smoke(s: Stage): Frame {
  const { w, h, u, r, big, secs } = s, els = smokeStamps();
  const wide = w / u / 1000, columns = Math.round(clamp(wide * 3, 3, 6)) + (big ? 1 : 0), each = Math.round((secs + 3) * 2.6);
  const puffs = many(columns, (k) => { const x = (w * (k + r.range(0.25, 0.75))) / columns, at = r() * TAU, v = r.range(0.5, 0.85); return many(each, (i) => ({ el: els[(i + k) % 4], x, at, v, born: i / 2.6 - 3 + r.range(-0.15, 0.15), life: r.range(4.2, 5.8), rise: h * r.range(0.75, 1.15), grow: r.range(0.8, 1.25), spin: r.range(-0.34, 0.34), turn: r() * TAU, push: r.range(-1, 1) })); }).flat().sort((a, b) => a.born - b.born);
  return (c, t) => {
    veil(c, s, "12,14,24", 0.46);
    c.imageSmoothingQuality = "medium";
    for (const p of puffs) {
      const q = (t - p.born) / p.life;
      if (q < 0 || q > 1) continue;
      const up = 1 - (1 - q) ** 1.5, size = u * (190 + 640 * up) * p.grow;
      // Puffs of one column follow the same bend, which turns them into one plume
      const x = p.x + Math.sin(up * 4.2 + p.at + t * p.v) * u * (24 + 130 * up) + p.push * u * 120 * up, y = h * 1.05 - up * p.rise;
      c.save();
      c.globalAlpha = Math.min(1, q * 6) * (1 - q) ** 1.2 * 0.72;
      c.translate(x, y);
      c.rotate(p.turn + t * p.spin);
      c.drawImage(p.el, -size / 2, -size / 2, size, size);
      c.restore();
    }
  };
}

/** Strikes are more than a second apart and the screen only brightens softly, so it is safe for people sensitive to flashes. */
function lightning(s: Stage): Frame {
  const { w, h, u, r, big, secs } = s;
  const fall = drops(s, big ? 220 : 140);
  const n = big ? 7 : 4;
  const strikes = many(n, (i) => {
    const lines: [number, number][][] = [];
    const grow = (x: number, y: number, end: number, step: number, forks: number) => {
      const line: [number, number][] = [[x, y]];
      while (y < end) {
        x += r.range(-1, 1) * step * 0.85;
        y += step * r.range(0.5, 1);
        line.push([x, y]);
        if (forks && r() < 0.24) grow(x, y, Math.min(end, y + h * r.range(0.08, 0.22)), step * 0.6, 0);
      }
      lines.push(line);
    };
    grow(w * r.range(0.12, 0.88), -10, h * r.range(0.5, 0.82), u * 46, 1);
    return { t: 0.9 + i * ((secs - 2.2) / n), lines };
  });
  return (c, t) => {
    veil(c, s, "8,10,30", 0.68);
    fall(c, t);
    for (const k of strikes) {
      const age = t - k.t;
      if (age < 0 || age > 0.7) continue;
      const a = age < 0.06 ? age / 0.06 : (1 - (age - 0.06) / 0.64) ** 1.6;
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = a * 0.3;
      c.fillStyle = "#aebcff";
      c.fillRect(0, 0, w, h);
      c.lineJoin = "round";
      for (const [width, color, o] of [[26, "#5a6cff", 0.16], [11, "#9fb0ff", 0.4], [4, "#ffffff", 1]] as const) {
        c.globalAlpha = a * o;
        c.strokeStyle = color;
        k.lines.forEach((line, i) => { c.lineWidth = u * width * (i === k.lines.length - 1 ? 1 : 0.5); c.beginPath(); line.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
      }
      c.globalCompositeOperation = "source-over";
    }
  };
}

function spotlights(s: Stage): Frame {
  const { w, h, u, r, big } = s;
  const n = big ? 8 : 5, dust = dot("255,255,255");
  const beams = many(n, (i) => ({ x: (w * (i + 0.5)) / n, rgb: SPARKS[i % SPARKS.length], v: r.range(0.7, 1.15), at: r() * TAU, wide: r.range(0.07, 0.11) }));
  const bits = many(big ? 90 : 55, () => ({ x: r() * w, y: r() * h, r: u * r.range(3, 9), at: r() * TAU, v: r.range(2, 5) }));
  const len = Math.hypot(w, h) * 1.05;
  return (c, t) => {
    veil(c, s, "8,6,24", 0.62);
    c.globalCompositeOperation = "lighter";
    for (const b of beams) {
      const a = -Math.PI / 2 + Math.sin(t * b.v + b.at) * 0.62;
      const g = c.createRadialGradient(b.x, h * 1.03, 0, b.x, h * 1.03, len);
      g.addColorStop(0, `rgba(${b.rgb},.62)`);
      g.addColorStop(0.45, `rgba(${b.rgb},.2)`);
      g.addColorStop(1, `rgba(${b.rgb},0)`);
      c.fillStyle = g;
      // Cones inside each other give a soft edge
      for (const k of [1.25, 1.08, 0.9, 0.72, 0.54, 0.36, 0.18]) {
        c.globalAlpha = 0.2;
        c.beginPath();
        c.moveTo(b.x, h * 1.03);
        c.arc(b.x, h * 1.03, len, a - b.wide * k, a + b.wide * k);
        c.closePath();
        c.fill();
      }
    }
    for (const p of bits) put(c, dust, p.x, p.y - t * u * 12, p.r, 0.35 + 0.35 * Math.sin(t * p.v + p.at));
  };
}

function lanterns(s: Stage): Frame {
  const { w, h, u, r, big, secs } = s;
  const el = stamp(120, 170, (c) => {
    const glow = c.createRadialGradient(60, 84, 10, 60, 84, 60);
    glow.addColorStop(0, "rgba(255,170,70,.55)");
    glow.addColorStop(1, "rgba(255,140,40,0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, 120, 170);
    const g = c.createLinearGradient(0, 36, 0, 130);
    g.addColorStop(0, "#d9641e");
    g.addColorStop(0.55, "#ffab45");
    g.addColorStop(1, "#fff0b8");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(42, 128);
    c.bezierCurveTo(26, 86, 24, 38, 60, 36);
    c.bezierCurveTo(96, 38, 94, 86, 78, 128);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(150,60,16,.35)";
    c.lineWidth = 1.5;
    c.beginPath();
    for (const x of [-9, 9]) { c.moveTo(60 + x, 128); c.bezierCurveTo(60 + x * 2.4, 86, 60 + x * 2, 44, 60, 36); }
    c.stroke();
    c.fillStyle = "#fffbe0";
    c.beginPath();
    c.ellipse(60, 127, 17, 4, 0, 0, TAU);
    c.fill();
  });
  const all = many(big ? 60 : 34, () => { const z = r(); return { x: r() * w, y: h * r.range(0.35, 1.5), s: u * (16 + z * 38), v: h * r.range(0.6, 1.0) * (0.75 + z * 0.4), at: r() * TAU, k: r.range(0.4, 0.9), z }; }).sort((a, b) => a.z - b.z);
  return (c, t) => {
    veil(c, s, "12,8,34", 0.5);
    for (const l of all) {
      const y = l.y - (t / secs) * l.v * (big ? 1.6 : 1), x = l.x + Math.sin(t * l.k + l.at) * u * 26;
      if (y < -l.s * 2 || y > h + l.s * 2) continue;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(t * l.k * 1.3 + l.at) * 0.08);
      c.globalAlpha = 0.72 + l.z * 0.28;
      c.drawImage(el, -l.s, -l.s * 1.4, l.s * 2, l.s * 2.83);
      c.restore();
    }
  };
}

/** Anything light that tumbles down: petals and confetti. */
function tumble({ w, h, u, r }: Stage, n: number, kinds: HTMLCanvasElement[], size: [number, number], speed: [number, number]): Frame {
  const all = many(Math.round(n * clamp((w * h) / (u * u * 1.4e6), 1, 1.8)), () => ({ el: r.pick(kinds), x: r() * w, y: -h * r.range(0.02, 1.15), s: u * r.range(...size), v: u * r.range(...speed), sway: u * r.range(30, 90), at: r() * TAU, k: r.range(0.7, 1.7), spin: r.range(-1.6, 1.6), flip: r.range(1.4, 3.4) }));
  return (c, t) => {
    c.globalAlpha = 0.96;
    for (const p of all) {
      const y = p.y + p.v * t;
      if (y < -p.s || y > h + p.s) continue;
      c.save();
      c.translate(p.x + Math.sin(t * p.k + p.at) * p.sway, y);
      c.rotate(p.at + t * p.spin);
      c.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(t * p.flip + p.at)));
      c.drawImage(p.el, -p.s / 2, -p.s / 2, p.s, p.s);
      c.restore();
    }
  };
}
function petals(s: Stage): Frame {
  const petal = (a: string, b: string) => stamp(64, 64, (c) => {
    const g = c.createLinearGradient(0, 60, 0, 4);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(32, 61);
    c.bezierCurveTo(6, 44, 6, 14, 26, 5);
    c.quadraticCurveTo(32, 13, 38, 5);
    c.bezierCurveTo(58, 14, 58, 44, 32, 61);
    c.fill();
  });
  return tumble(s, s.big ? 190 : 100, [petal("#ff8fb0", "#ffe3ec"), petal("#ffb3c8", "#fff6f8"), petal("#ffd27a", "#fffdf2")], [22, 52], [150, 330]);
}
function confetti(s: Stage): Frame {
  const chip = (color: string, round: boolean) => stamp(32, 32, (c) => { c.fillStyle = color; c.beginPath(); if (round) c.arc(16, 16, 9, 0, TAU); else c.rect(8, 3, 16, 26); c.fill(); });
  return tumble(s, s.big ? 300 : 170, ["#ff4d6d", "#ffd23f", "#3ddc97", "#4cc9f0", "#b388ff", "#ff9f1c"].flatMap((x) => [chip(x, false), chip(x, true)]), [24, 44], [240, 480]);
}

function fireflies(s: Stage): Frame {
  const { w, h, u, r, big } = s;
  const el = dot("214,255,120", 0.1);
  const all = many(big ? 110 : 62, () => ({ x: r() * w, y: h * (1 - r() ** 1.3 * 0.9), r: u * r.range(12, 34), a: r() * TAU, b: r() * TAU, k: r.range(0.3, 0.8), v: r.range(1.2, 2.8), d: u * r.range(60, 170) }));
  return (c, t) => {
    veil(c, s, "4,14,20", 0.58);
    c.globalCompositeOperation = "lighter";
    for (const f of all) put(c, el, f.x + Math.sin(t * f.k + f.a) * f.d, f.y + Math.cos(t * f.k * 1.3 + f.b) * f.d * 0.6 - t * u * 10, f.r, Math.max(0, Math.sin(t * f.v + f.a)) ** 1.5);
  };
}

function hearts({ w, h, u, r, big, secs }: Stage): Frame {
  const kinds = [["#ff9ab0", "#f0305a"], ["#ffd0da", "#ff6f91"], ["#ffffff", "#ffc2d1"]].map(([a, b]) => stamp(80, 80, (c) => {
    const g = c.createRadialGradient(30, 26, 4, 40, 40, 44);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.beginPath();
    heart(c, 40, 40, 70);
    c.fill();
  }));
  const all = many(big ? 80 : 40, () => { const z = r(); return { el: r.pick(kinds), x: r() * w, y: h * r.range(1.02, 1.9), s: u * (26 + z * 74), v: h * r.range(1.25, 1.9), at: r() * TAU, k: r.range(0.8, 1.7), z }; });
  return (c, t) => {
    for (const p of all) {
      const y = p.y - (t / secs) * p.v * (big ? 1.5 : 1.15);
      if (y < -p.s || y > h + p.s) continue;
      const beat = 1 + Math.sin(t * 5 + p.at) * 0.06;
      c.save();
      c.translate(p.x + Math.sin(t * p.k + p.at) * u * 34, y);
      c.rotate(Math.sin(t * p.k + p.at) * 0.22);
      c.globalAlpha = (0.6 + p.z * 0.35) * clamp((y / h) * 3, 0, 1);
      c.drawImage(p.el, (-p.s * beat) / 2, (-p.s * beat) / 2, p.s * beat, p.s * beat);
      c.restore();
    }
  };
}

const MAKE: Record<EffectId, (s: Stage) => Frame> = { butterflies, stars, fireworks, snow, rain, smoke, lightning, spotlights, lanterns, petals, fireflies, hearts, confetti };

/** Prepares one show for a canvas of this size. The result paints any moment of it; it fades in and out by itself. */
export function createEffect(id: EffectId, w: number, h: number, moment: Moment, seed: number): Frame {
  const secs = SECONDS[moment], big = moment !== "minute";
  const stage: Stage = { w, h, u: Math.min(w, h) / 1000, r: rng(seed), big, secs };
  const frames = [MAKE[id](stage)];
  if (moment === "midnight") frames.push(MAKE.confetti(stage));
  return (c, t) => {
    c.clearRect(0, 0, w, h);
    for (const f of frames) { c.save(); f(c, t); c.restore(); }
    const show = clamp(Math.min(t / 0.8, (secs - t) / 1.3), 0, 1);
    if (show < 1) { c.save(); c.globalCompositeOperation = "destination-in"; c.fillStyle = `rgba(0,0,0,${show})`; c.fillRect(0, 0, w, h); c.restore(); }
  };
}
