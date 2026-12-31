import { type Ctx, type FontSpec, alpha, digits, fillBox, group, lin, para, shadow, text } from "@/lib/draw/core";
import type { Box } from "@/lib/draw/core";
import type { Picture, ThemeArgs } from "../../types";
import { headlineOf, namesOf, units } from "./kit";

/** Wide screens: the whole picture at full height, untouched, with its subject in the free space beside the words. Only the side behind the words is darkened. */
export function besidePhoto(c: Ctx, { bleed: b, p }: ThemeArgs, photo: Picture, at: number, focusY = 0.5, smear = false) {
  const right = b.x + b.w, room = right - 1000;
  const k = Math.max(b.h / photo.height, (room * 1.12) / photo.width), w = photo.width * k, h = photo.height * k;
  const x = Math.max(1000 + room / 2 - w * at, right - w), y = b.y - (h - b.h) * focusY;
  // Behind the words the picture goes on as its own mirror image, or, when its subject stands close to the edge, as that edge drawn out sideways
  if (smear && x > b.x) c.drawImage(photo, 0, 0, photo.width * 0.012, photo.height, b.x, y, x - b.x + 1, h);
  for (let i = 0; i < (smear ? 1 : 9) && x - w * (i - 1) > b.x; i++) group(c, () => {
    const flip = i % 2 === 1;
    c.translate(x - w * i + (flip ? w : 0), 0);
    c.scale(flip ? -1 : 1, 1);
    c.drawImage(photo, -0.5, y, w + 1, h);
  });
  const end = 1000 + room * 0.36;
  fillBox(c, { ...b, w: end - b.x }, lin(c, b.x, 0, end, 0, [[0, alpha(p.bg, 0.97)], [0.5, alpha(p.bg, 0.92)], [0.78, alpha(p.bg, 0.55)], [1, alpha(p.bg, 0)]]));
}

/** How a landscape photo stands in an upright picture. */
export interface Stand {
  /** Middle of the subject, and the share of the photo's width that must stay in view around it. */
  at: number; keep: number;
  /** Where spare height goes: 0 all below the photo, 1 all above it. */
  above: number;
}
/** Where the photo lands. Shorter than the picture when the subject needs the room, never narrower. */
export function standing({ bleed: b }: ThemeArgs, img: Picture, s: Stand): Box {
  const full = Math.max(b.w, (b.h * img.width) / img.height);
  const w = Math.max(b.w, Math.min(full, b.w / s.keep)), h = (w * img.height) / img.width;
  // A logo or the welcome on top pushes the words down, and the photo goes along as far as there is room
  const spare = b.h - h, y = b.y + (spare < 0 ? spare / 2 : Math.max(spare * s.above, Math.min(spare, -b.y - 60)));
  return { x: Math.min(b.x, Math.max(b.x + b.w - w, b.x + b.w / 2 - w * s.at)), y, w, h };
}
/** Paints the photo there and lets its edges run into plain colour. Returns the box, so type can follow the subject. */
export function stand(c: Ctx, a: ThemeArgs, s: Stand, over: string, under: string): Box {
  const b = a.bleed;
  fillBox(c, b, lin(c, 0, b.y, 0, b.y + b.h, [[0, over], [1, under]]));
  if (!a.photo) return b;
  const r = standing(a, a.photo, s), end = r.y + r.h, fade = r.h * 0.26;
  c.drawImage(a.photo, r.x, r.y, r.w, r.h);
  if (r.y > b.y + 1) { fillBox(c, { ...b, h: r.y - b.y + 1 }, over); fillBox(c, { ...b, y: r.y, h: fade }, lin(c, 0, r.y, 0, r.y + fade, [[0, over], [0.35, alpha(over, 0.62)], [1, alpha(over, 0)]])); }
  if (end < b.y + b.h - 1) { fillBox(c, { ...b, y: end - 1, h: b.y + b.h - end + 1 }, under); fillBox(c, { ...b, y: end - fade, h: fade }, lin(c, 0, end - fade, 0, end, [[0, alpha(under, 0)], [0.65, alpha(under, 0.62)], [1, under]])); }
  return r;
}

/** One line across the top: a small fact on the left, the names on the right. The names move down when a portrait needs the corner. */
export function topLine(c: Ctx, a: ThemeArgs, left: string, y = 30) {
  const o = { font: a.body, size: 34, color: a.p.ink };
  text(c, left, 0, y, { ...o, max: 480 });
  if (!a.hasPortrait) text(c, namesOf(a), 1000, y, { ...o, align: "right", max: 480 });
}
export const cornerPortrait = () => ({ x: 896, y: 104, r: 104 });

interface Closing { align?: "left" | "center"; num?: FontSpec; numSize?: number; head?: FontSpec; headSize?: number; rule?: boolean }
/** Headline, clock and message, stacked up from the bottom edge. Returns the y of the top. */
export function closing(c: Ctx, a: ThemeArgs, o: Closing = {}): number {
  const { p, body, display, H, text: t } = a, left = o.align !== "center", x = left ? 0 : 500, align = left ? "left" as const : "center" as const;
  const numSize = o.numSize ?? 150, list = units(a), col = 1000 / list.length;
  let y = H;
  const foot = [a.hasPortrait ? namesOf(a) : "", t.milestone].filter(Boolean).join("  ·  ");
  if (foot) { text(c, foot, x, y - 6, { font: body, size: 34, color: p.accent, align, max: 1000 }); y -= 54; }
  y -= para(c, t.message, x, y, { font: body, size: 36, color: p.ink, width: 980, lines: 2, align, anchor: "bottom", lh: 1.28 }) + 40;
  list.forEach(([n, l], i) => {
    const cx = left ? col * i : col * (i + 0.5);
    digits(c, n, cx, y - 46 - numSize * 0.37, { font: o.num ?? display, size: numSize, color: p.ink, align, max: col - 36 });
    text(c, l, left ? cx + 3 : cx, y, { font: body, size: 31, color: p.accent, align });
  });
  y -= 46 + numSize * 0.74 + 34;
  if (o.rule !== false) { fillBox(c, { x: 0, y, w: 1000, h: 2 }, alpha(p.ink, 0.35)); y -= 30; }
  if (!o.head) return y;
  let h = 0;
  shadow(c, 26, alpha(p.bg, 0.6), 0, 2, () => { h = para(c, headlineOf(a), x, y, { font: o.head!, size: o.headSize ?? 84, color: p.ink, width: 1000, lines: 2, align, anchor: "bottom", lh: 1.08 }); });
  return y - h;
}
