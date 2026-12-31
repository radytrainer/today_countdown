import { type AnyDef, themeOf } from "@/designs/registry";
import type { Palette, Picture } from "@/designs/types";
import type { Design } from "./design";
import { type Box, type Ctx, type FontSpec, alpha, fill, fontString, group, lin, luminance, measure, mix, shadow, stroke, text } from "./draw/core";
import { type Write, borderOf } from "./borders";
import type { Logo } from "./extras-types";
import { type NameLook, lookOfNames } from "./name-looks";
import { circle, heart, rr } from "./draw/shapes";
import { getFont } from "./fonts";
import { KHMER_YEAR } from "./khmer";
import { type DayTime, TARGET_YEAR } from "./time";

/* Things a user adds to any theme: styled names, a logo, and the welcome to the new year.
   They get strips of their own above and below the layout, which gives way, so nothing is ever covered. */

export const welcomeKhmer = (year: number) => `សូមស្វាគមន៍ឆ្នាំ${KHMER_YEAR(year)}`;
export const welcomeEnglish = (year: number) => `Welcome ${year}`;
/** All through January of the new year. */
export const isWelcome = (t: DayTime) => t.year === TARGET_YEAR && t.dayOfYear <= 31;

/** Light themes that are light where the names go: at the foot, and at the top. */
const LIGHT_FOOT = ["theme-single", "theme-crush", "theme-fall-in-love"];
const LIGHT_TOP = ["theme-single", "theme-crush", "theme-fall-in-love", "theme-family", "theme-in-relationship"];
const LOVE = ["couple", "crush", "fall-in-love", "in-relationship", "long-distance"];

const KHMER = /[\u1780-\u17ff]/;
const GROTESK: FontSpec = { family: "Space Grotesk", weight: 700 };
interface Plate { w: number; h: number; draw(x: number, y: number): void }
/** Faces differ a lot in how large they look at one size. */
const SCALE: Record<string, number> = { Moul: 0.76, Angkor: 0.78, Bokor: 1.02, Koulen: 1, Fasthand: 0.94, Preahvihear: 0.8, "Kantumruy Pro": 0.96, Battambang: 0.96, "Great Vibes": 1.3, Anton: 0.96, Bungee: 0.88, "Cormorant Garamond": 1.16, "EB Garamond": 1.12, Italiana: 1.12, Caveat: 1.2, "Space Mono": 0.92, Syne: 0.94, "Bodoni Moda": 1.02 };
const SCRIPTS = ["Great Vibes", "Caveat"];

/** Names in the border and the font of a look. `h` is the height of the whole plate; long names shrink to stay within `max`. */
export function namePlate(c: Ctx, names: string[], look: NameLook, o: { h: number; max: number; p: Palette; custom?: FontSpec; love?: boolean; /** The plate stands on a light picture. */ light?: boolean }): Plate {
  const { p } = o, spec = borderOf(look);
  const latin = o.custom ?? look.font, script = SCRIPTS.includes(latin.family);
  const list = names.map((n) => (spec.upper && !script ? n.toUpperCase() : n));
  const fontOf = (s: string) => (KHMER.test(s) ? look.khmer : latin);
  // Khmer and joined-up writing must never be spaced out
  const ls = (s: string) => (KHMER.test(s) || script ? 0 : spec.ls ?? 0.01);
  let h = o.h, size = h * 0.5 * (spec.size ?? 1), pad = h * spec.pad;
  const px = (s: string, q: number) => q * (SCALE[fontOf(s).family] ?? 1);
  const width = (s: string, q: number) => measure(c, s, fontOf(s), px(s, q), ls(s)) - ls(s) * px(s, q);
  const and = (q: number) => q * 0.72 * (SCALE[latin.family] ?? 1);
  const between = () => (o.love ? Math.max(size, h * 0.42) * 1.15 : measure(c, "&", latin, and(size)) + size * 0.62);
  /** All names stand on one line, whatever hangs below or above their letters. */
  const rise = (s: string) => { let v = 0; group(c, () => { c.font = fontString(fontOf(s), 100); v = c.measureText(KHMER.test(s) ? "ក" : "H").actualBoundingBoxAscent / 200; }); return v * px(s, size); };
  const wide = () => list.reduce((n, s) => n + width(s, size), 0) + between() * (list.length - 1);
  // Long names: first the ornaments give way a little, then everything shrinks together
  if (wide() + pad * 2 > o.max) pad = Math.max(pad * 0.72, Math.min(pad, (o.max - wide()) / 2));
  const k = Math.min(1, o.max / (wide() + pad * 2));
  if (k < 1) { const g = Math.max(k, 0.62); h *= g; pad *= g; size *= g; const over = (o.max - pad * 2) / wide(); if (over < 1) size *= Math.max(0.3, over * 0.96); }
  const w = Math.max(wide() + pad * 2, h * 1.9);
  const bright = luminance(p.accent) > 0.22 ? p.accent : mix(p.accent, "#ffffff", 0.55);
  const second = mix(p.accent2, "#ffffff", luminance(p.accent2) > 0.12 ? 0.1 : 0.45);
  const dark = [p.bg, p.bg2, p.accent2, p.ink].sort((a, b) => luminance(a) - luminance(b))[0];
  const night = mix(dark, "#000000", 0.35);
  // Designs that let the picture through turn dark on a light one
  const flip = !!o.light && spec.halo === "dark";
  const deep = (a: string) => { let v = a; while (luminance(v) > 0.16) v = mix(v, "#000000", 0.12); return v; };
  const tones = flip ? { bright: deep(p.accent), second: deep(p.accent2), night: "#ffffff", line: night } : { bright, second, night, line: "#ffffff" };

  return { w, h, draw(x, cy) {
    const y = cy + h * (spec.dy ?? 0), room = between();
    let left = x + (w - wide()) / 2;
    const parts = list.map((s) => { const l = left, r = l + width(s, size); left = r + room; return { l, r }; });
    const l = parts[0].l, r = parts[parts.length - 1].r;
    const initials = names.map((s) => (KHMER.test(s) ? s.trim().replace(/^([\u1780-\u17b3]).*$/u, "$1") : [...s.trim()][0].toUpperCase()));
    const q = { c, x, y: cy - h / 2, w, h, cy: y, pad: l - x, l, r, parts, size, initials, font: fontOf(initials[0]), love: !!o.love, light: !!o.light, ...tones };
    if (spec.halo && !flip) group(c, () => {
      // A soft shade, so letters without a box can be read on any picture
      c.translate(x + w / 2, cy);
      c.scale(w / h / 1.5, 1);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, h * 0.9);
      g.addColorStop(0, alpha(night, 0.5));
      g.addColorStop(0.6, alpha(night, 0.26));
      g.addColorStop(1, alpha(night, 0));
      c.fillStyle = g;
      c.fillRect(-h, -h, h * 2, h * 2);
    });
    group(c, () => spec.paint(q));
    const write: Write = (color, sep, t = {}) => list.forEach((s, n) => {
      const dx = t.dx ?? 0, ty = y + (t.dy ?? 0);
      if (n) {
        const mid = (parts[n - 1].r + parts[n].l) / 2 + dx;
        if (o.love) { if (t.outline) stroke(c, t.outline.color, t.outline.width, () => heart(c, mid, ty + h * 0.01, h * 0.24)); fill(c, sep, () => heart(c, mid, ty + h * 0.01, h * 0.24)); }
        else text(c, "&", mid, ty, { font: latin, size: and(size), color: sep, align: "center", baseline: "mid", stroke: t.outline });
      }
      text(c, s, parts[n].l + dx, ty + rise(s), { font: fontOf(s), size: px(s, size), color, ls: ls(s), stroke: t.outline });
    });
    const coat = () => (spec.letters ? spec.letters(q, write) : write(...spec.ink(q)));
    if (spec.halo === "dark" && !spec.letters) { shadow(c, h * 0.16, alpha(tones.night, 0.9), 0, flip ? 0 : h * 0.015, coat); }
    else coat();
  } };
}

/** The logo, on a plate when it would not stand out by itself. */
function logoPlate(c: Ctx, img: Picture, l: Logo, darkScene: boolean, h: number, max: number): Plate {
  const lost = darkScene ? l.tone < 0.35 : l.tone > 0.68;
  const plate = l.plate !== "auto" ? l.plate : l.clear && lost ? "card" : l.clear ? "none" : "picture";
  if (plate === "circle") {
    const d = Math.min(h * 1.3, max), inner = l.clear ? d * 0.68 : d * 0.94;
    return { w: d, h: d, draw(x, y) {
      const cx = x + d / 2;
      shadow(c, d * 0.16, "rgba(0,0,0,.4)", 0, d * 0.03, () => fill(c, "#ffffff", () => circle(c, cx, y, d / 2)));
      group(c, () => { c.beginPath(); circle(c, cx, y, d * 0.47); c.clip(); const k = (l.clear ? Math.min : Math.max)(inner / img.width, inner / img.height); c.drawImage(img, cx - (img.width * k) / 2, y - (img.height * k) / 2, img.width * k, img.height * k); });
    } };
  }
  const pad = plate === "card" ? h * 0.16 : 0;
  const k = Math.min((h - pad * 2) / img.height, (max - pad * 3) / img.width);
  const iw = img.width * k, ih = img.height * k, w = iw + pad * 3, full = ih + pad * 2;
  return { w, h: full, draw(x, y) {
    const box = () => rr(c, x, y - full / 2, w, full, Math.min(w, full) * 0.18);
    if (plate === "card") shadow(c, h * 0.2, "rgba(0,0,0,.35)", 0, h * 0.05, () => fill(c, l.clear && l.tone > 0.68 ? "#15161c" : "#ffffff", box));
    const pic = () => c.drawImage(img, x + (w - iw) / 2, y - ih / 2, iw, ih);
    if (plate === "picture") {
      shadow(c, h * 0.2, "rgba(0,0,0,.4)", 0, h * 0.05, () => fill(c, "#ffffff", box));
      group(c, () => { c.beginPath(); box(); c.clip(); pic(); });
      stroke(c, "rgba(255,255,255,.9)", Math.max(1.5, h * 0.025), box);
    } else if (plate === "none") shadow(c, h * 0.14, darkScene ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.7)", 0, h * 0.02, pic);
    else pic();
  } };
}

/** The border and font for the names, or null for plain text. By default only names the user typed get one. */
export function nameLook(d: Design, def: AnyDef): NameLook | null {
  const typed = [d.text.nameA, d.text.nameB].some((s) => s?.trim());
  if (d.nameStyle === "classic" || (d.nameStyle === "auto" && !typed)) return null;
  return lookOfNames(def, d.nameStyle);
}

/** Plans the strips inside a safe area. `room` is what is left for the theme. */
export function planExtras(c: Ctx, d: Design, time: DayTime, names: string[], p: Palette, safe: Box, logo: Picture | null | undefined, screen = safe): { room: Box; styled: boolean; paint(): void } {
  const theme = themeOf(d);
  // `safe` is narrower than the screen when the words stand beside a photo
  const split = screen.w > safe.w;
  const wide = screen.w / screen.h > 1.45;
  const u = Math.min(safe.w, safe.h * 1.15) / 1000, gap = 26 * u;
  const jobs: (() => void)[] = [];
  let top = 0, bottom = 0;
  const style = nameLook(d, theme);
  const shown = names.filter((s) => s.trim());
  const love = LOVE.includes(theme.category) && !theme.place;

  const onLight = (up: boolean) => d.background.kind === "theme" && (up ? LIGHT_TOP : LIGHT_FOOT).includes(theme.id) && luminance(p.ink) < 0.4;

  // The logo first, at the outer edge
  let badge: Plate | null = null, spot = d.logo?.spot ?? "auto";
  if (spot === "auto") spot = split ? "top-right" : wide ? "top-left" : "top-center";
  if (logo && d.logo) {
    badge = logoPlate(c, logo, d.logo, !onLight(spot.startsWith("top")), (wide ? 150 : d.logo.clear ? 118 : 150) * u * d.logo.size, Math.min(screen.w * (wide ? 0.2 : split ? 0.3 : 0.62), 420 * u * d.logo.size));
    const [v, side] = spot.split("-");
    const plate = badge;
    const x = side === "left" ? safe.x : side === "right" ? screen.x + screen.w - plate.w : safe.x + (safe.w - plate.w) / 2;
    const y = v === "top" ? safe.y + plate.h / 2 : safe.y + safe.h - plate.h / 2;
    jobs.push(() => plate.draw(x, y));
    // On wide screens the corners are free
    if (!(split ? side === "right" : wide && side !== "center")) { if (v === "top") top += plate.h + gap; else bottom += plate.h + gap; }
  }
  if (isWelcome(time)) {
    const h = 172 * u, y = safe.y + top, light = luminance(p.accent) > 0.3 ? p.accent : "#ffd76a";
    jobs.push(() => {
      const x = safe.x + safe.w / 2, w = Math.min(safe.w, 860 * u);
      shadow(c, 30 * u, "rgba(0,0,0,.45)", 0, 6 * u, () => fill(c, "rgba(16,8,24,.72)", () => rr(c, x - w / 2, y, w, h, 34 * u)));
      stroke(c, lin(c, x - w / 2, 0, x + w / 2, 0, [[0, alpha(light, 0.2)], [0.5, light], [1, alpha(light, 0.2)]]), 3.5 * u, () => rr(c, x - w / 2 + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, 32 * u));
      text(c, welcomeKhmer(time.year), x, y + 60 * u, { font: { family: "Moul" }, size: 50 * u, color: light, align: "center", baseline: "mid", max: w - 70 * u });
      text(c, welcomeEnglish(time.year), x, y + 134 * u, { font: GROTESK, size: 38 * u, color: "#ffffff", align: "center", baseline: "mid", ls: 0.04 });
    });
    top += h + gap;
  }
  if (style && shown.length) {
    const up = d.nameSpot === "top";
    const plate = namePlate(c, shown, style, { light: onLight(up), h: 150 * u, max: Math.min(safe.w, 960 * u), p, custom: getFont(d.fontId)?.spec, love });
    const x = safe.x + (safe.w - plate.w) / 2;
    const y = up ? safe.y + top + plate.h / 2 : safe.y + safe.h - bottom - plate.h / 2;
    jobs.push(() => plate.draw(x, y));
    if (up) top += plate.h + gap; else bottom += plate.h + gap;
  }
  return { room: { x: safe.x, y: safe.y + top, w: safe.w, h: safe.h - top - bottom }, styled: !!style, paint: () => jobs.forEach((j) => group(c, j)) };
}
