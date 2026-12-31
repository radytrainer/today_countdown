import { MAP_H, type ProvinceId, SHAPES } from "@/lib/cambodia-map";
import { type Box, type Ctx, alpha, clamp, digits, fill, fillBox, group, lin, measure, mix, para, radial, shadow, stroke, text } from "@/lib/draw/core";
import { circle, heart, rr } from "@/lib/draw/shapes";
import { distanceKm } from "@/lib/link";
import type { LinkPin, ThemeArgs, ThemeDef } from "../types";
import { headlineOf, yearOf } from "./2027/kit";
import { closing } from "./2027/photo";
import { PROVINCES } from "./cambodia";

const KHMER = { family: "Koulen" }, CLOCK = { family: "Jost", weight: 500 };
const nameOf = (id: ProvinceId) => PROVINCES.find((p) => p.id === id)!;
const IDS = Object.keys(SHAPES) as ProvinceId[];

const outlines = new Map<string, Path2D>();
const outline = (d: string) => { let p = outlines.get(d); if (!p) outlines.set(d, (p = new Path2D(d))); return p; };

interface Piece extends LinkPin { x: number; y: number; s: number; r: number; home: [number, number] }

/** Lifts both provinces off the map, large enough for a face, and slides them apart until a line fits between them. */
function lift(pins: LinkPin[], map: Box, room: Box): Piece[] {
  const k = map.w / 1000, u = Math.min(room.w, room.h * 1.35) / 1000;
  const list = pins.map((pin): Piece => {
    const { at, box, eye } = SHAPES[pin.id], s = Math.min(0.4 * u, (118 * u) / eye[2]);
    return { ...pin, s, r: (Math.max(box[2] - box[0], box[3] - box[1]) / 2) * s, x: map.x + at[0] * k, y: map.y + at[1] * k, home: [map.x + at[0] * k, map.y + at[1] * k] };
  });
  const [a, b] = list;
  const hold = (p: Piece) => {
    const [l, t, r, d] = SHAPES[p.id].box.map((v) => v * p.s), side = Math.max(0, 130 * u - Math.min(-l, r));
    p.x = clamp(p.x, room.x - l + side, room.x + room.w - r - side);
    p.y = clamp(p.y, room.y - t, room.y + room.h - d - 104 * u);
  };
  hold(a);
  hold(b);
  for (let i = 0; i < 40; i++) {
    let dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    // One above the other also needs room for the names in between
    const need = a.r + b.r + (90 + (100 * Math.abs(dy)) / (d || 1)) * u;
    if (d >= need) break;
    // Where the map is too low for one above the other, they go side by side
    if (i > 10 || d < 1) { dx = (dx || 1) * (1 + i / 4); dy *= 0.6; }
    const n = Math.hypot(dx, dy) || 1, push = (need - d) / 2 + 1;
    a.x -= (dx / n) * push; a.y -= (dy / n) * push;
    b.x += (dx / n) * push; b.y += (dy / n) * push;
    hold(a);
    hold(b);
  }
  return list;
}

function drawMap(c: Ctx, a: ThemeArgs, room: Box) {
  const { p, body, time } = a, pins = a.link ?? [];
  const k = Math.min(room.w / 1000, room.h / MAP_H), map = { x: room.x + (room.w - 1000 * k) / 2, y: room.y + (room.h - MAP_H * k) / 2, w: 1000 * k, h: MAP_H * k };
  const chosen = pins.map((x) => x.id);
  const onMap = (fn: () => void) => group(c, () => { c.translate(map.x, map.y); c.scale(k, k); fn(); });

  // Land: a shadow first, then every province in a slightly different paper
  onMap(() => shadow(c, 46, alpha(p.ink, 0.3), 0, 20, () => { c.fillStyle = p.bg2; for (const id of IDS) c.fill(outline(SHAPES[id].map)); }));
  onMap(() => {
    c.lineJoin = "round";
    IDS.forEach((id, i) => {
      const path = outline(SHAPES[id].map), on = chosen.includes(id);
      c.fillStyle = on ? mix(p.accent, p.bg2, 0.35) : mix(p.bg2, p.accent2, [0, 0.16, 0.07, 0.22, 0.11][(i * 7) % 5]);
      c.fill(path);
      c.strokeStyle = mix(p.accent2, "#ffffff", 0.25);
      c.lineWidth = 2;
      c.stroke(path);
    });
  });
  if (pins.length < 2) return;

  const pieces = lift(pins, map, room), [m, n] = pieces, u = Math.min(room.w, room.h * 1.35) / 1000;
  const eye = (q: Piece) => [q.x + SHAPES[q.id].eye[0] * q.s, q.y + SHAPES[q.id].eye[1] * q.s] as const;
  const [ax, ay] = eye(m), [bx, by] = eye(n), dist = Math.hypot(bx - ax, by - ay), sign = bx >= ax ? 1 : -1, bow = Math.min(dist * 0.24, 130 * u);
  // Always arches upwards
  const mx = (ax + bx) / 2 + ((by - ay) / dist) * bow * 2 * sign, my = Math.max(room.y - 20, (ay + by) / 2 - ((bx - ax) / dist) * bow * 2 * sign);
  const on = (t: number) => [(1 - t) ** 2 * ax + 2 * t * (1 - t) * mx + t * t * bx, (1 - t) ** 2 * ay + 2 * t * (1 - t) * my + t * t * by] as const;
  const arc = () => { c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, bx, by); };

  group(c, () => {
    c.lineCap = "round";
    stroke(c, "#ffffff", 17 * u, arc);
    stroke(c, p.accent, 7 * u, arc);
  });
  for (const q of pieces) {
    const shape = SHAPES[q.id], path = outline(shape.piece), [l, t, r, d] = shape.box, [ex, ey, er] = shape.eye;
    const inPiece = (fn: () => void) => group(c, () => { c.translate(q.x, q.y); c.scale(q.s, q.s); c.lineJoin = "round"; fn(); });
    inPiece(() => { c.lineWidth = (22 * u) / q.s; c.strokeStyle = "#ffffff"; c.fillStyle = "#ffffff"; shadow(c, (34 * u) / q.s, alpha(p.ink, 0.5), 0, (12 * u) / q.s, () => c.stroke(path)); c.fill(path); });
    inPiece(() => {
      c.clip(path);
      // The middle of the photo, where the face is, goes to the roomiest part of the province
      const rx = Math.max(ex - l, r - ex, er) + 6, ry = Math.max((ey - t) / 0.9, (d - ey) / 1.1, er) + 6;
      if (q.paint) q.paint({ x: ex - rx, y: ey - ry * 0.9, w: rx * 2, h: ry * 2 });
      else fillBox(c, { x: l, y: t, w: r - l, h: d - t }, p.accent);
    });
  }

  // A light runs along the line, from one to the other and back
  const [t0, t1] = [Math.min(0.42, (m.r * 0.8) / dist), Math.max(0.58, 1 - (n.r * 0.8) / dist)];
  const beat = time.seconds % 24, go = (beat < 12 ? beat : 24 - beat) / 12, [px, py] = on(t0 + (t1 - t0) * go);
  shadow(c, 14 * u, alpha(p.accent, 0.8), 0, 0, () => fill(c, "#ffffff", () => circle(c, px, py, 13 * u)));
  fill(c, p.accent, () => circle(c, px, py, 7.5 * u));

  const km = `${distanceKm([m.id, n.id])} km`, size = 40 * u, w = measure(c, km, body, size) + 104 * u, h = 68 * u, [cx, cy] = on((t0 + t1) / 2);
  shadow(c, 20 * u, alpha(p.ink, 0.35), 0, 6 * u, () => fill(c, "#ffffff", () => rr(c, cx - w / 2, cy - h / 2, w, h, h / 2)));
  fill(c, p.accent, () => heart(c, cx - w / 2 + 44 * u, cy + 1 * u, 34 * u));
  text(c, km, cx - w / 2 + 74 * u, cy, { font: body, size, color: p.ink, baseline: "mid" });

  pieces.forEach((q) => {
    const { khmer, name } = nameOf(q.id), y = q.y + SHAPES[q.id].box[3] * q.s;
    const halo = { color: p.bg2, width: 11 * u };
    text(c, khmer, q.x, y + 52 * u, { font: KHMER, size: 48 * u, color: p.accent, align: "center", stroke: halo, max: 360 * u });
    text(c, [q.who, name].filter(Boolean).join(", "), q.x, y + 92 * u, { font: body, size: 33 * u, color: p.ink, align: "center", stroke: halo, max: 420 * u });
  });
}

/** Map data and Creative Commons photos ask for the names of their makers. */
function credits(c: Ctx, a: ThemeArgs) {
  const photos = (a.link ?? []).flatMap(({ credit: k }) => (k ? [[k.by, k.license].filter(Boolean).join(", ")] : []));
  const line = ["Map © OpenStreetMap contributors", photos.length && `Photos: ${[...new Set(photos)].join("; ")}`].filter(Boolean).join(". ");
  text(c, line, 1000, Math.min(a.under ? a.under + 30 : a.H + 46, a.bleed.y + a.bleed.h - 12), { font: a.body, size: 20, color: alpha(a.p.ink, 0.75), align: "right", max: 1000 });
}

/** Two people, two provinces, one line. Their photos take the shape of where they live. */
export const provinceMapTheme: ThemeDef = {
  id: "theme-province-map",
  category: "long-distance",
  name: "Two Provinces",
  description: "A map of Cambodia. Choose two provinces, put a photo inside each one, and a line joins them with the distance between you.",
  tags: ["map", "cambodia", "khmer", "provinces", "two photos", "distance", "line", "light"],
  words: { headline: "Two places, one heart", message: "Every road in Cambodia leads me back to you.", nameA: "You", nameB: "Me" },
  palette: { bg: "#CFE0E4", bg2: "#FBFAF5", ink: "#13262E", accent: "#C5281F", accent2: "#9DBCBE" },
  fonts: { display: { family: "Fraunces", weight: 900 }, body: { family: "Jost", weight: 500 } },
  extraFont: { spec: KHMER, sample: PROVINCES.map((p) => p.khmer).join("") },
  beside: true, link: true,
  background(c, a) {
    const b = a.bleed, x = a.beside ? (1000 + b.x + b.w) / 2 : 500, y = a.beside ? b.y + b.h / 2 : a.H * 0.42;
    fillBox(c, b, lin(c, 0, b.y, 0, b.y + b.h, [[0, mix(a.p.bg, "#ffffff", 0.35)], [1, a.p.bg]]));
    fillBox(c, b, radial(c, x, y, 0, 900, [[0, "rgba(255,255,255,.75)"], [1, "rgba(255,255,255,0)"]]));
    // Lines of latitude and longitude
    group(c, () => stroke(c, alpha(a.p.accent2, 0.4), 1.5, () => {
      for (let i = Math.ceil((b.x - 500) / 170); 500 + i * 170 < b.x + b.w; i++) { c.moveTo(500 + i * 170, b.y); c.lineTo(500 + i * 170, b.y + b.h); }
      for (let j = Math.ceil((b.y - 60) / 170); 60 + j * 170 < b.y + b.h; j++) { c.moveTo(b.x, 60 + j * 170); c.lineTo(b.x + b.w, 60 + j * 170); }
    }));
  },
  draw(c, a) {
    credits(c, a);
    const { p, display, body, time, H, bleed: b } = a;
    if (a.beside) {
      drawMap(c, a, { x: 1090, y: b.y + 70, w: b.x + b.w - 1090 - 60, h: b.h - 130 });
      text(c, time.dateLong, 0, 30, { font: body, size: 36, color: p.ink });
      digits(c, yearOf(a), 500, 236, { font: display, size: 420, color: p.ink, max: 1000 });
      closing(c, a, { head: display, headSize: 82, num: CLOCK, numSize: 172 });
    } else {
      text(c, time.dateLong, 1000, 36, { font: body, size: 34, color: p.ink, align: "right" });
      digits(c, yearOf(a), 0, 100, { font: display, size: 230, color: p.ink, align: "left", max: 480 });
      para(c, headlineOf(a), 1000, 72, { font: display, size: 56, color: p.accent, width: 400, lines: 2, align: "right", lh: 1.08 });
      const end = closing(c, a, { num: CLOCK, numSize: H < 1350 ? 122 : 160 });
      drawMap(c, a, { x: -20, y: 214, w: 1040, h: Math.min(end, H) - 214 });
    }
  },
};
