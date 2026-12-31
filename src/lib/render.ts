import { getFrame, getProfile, getTheme, themeOf } from "@/designs/registry";
import { getCategory } from "@/designs/categories";
import type { Art, FrameDef, FrameWindow, Palette, Picture, Scene } from "@/designs/types";
import { type Design, resolveText } from "./design";
import { type Box, type Ctx, alpha, at, digits, fill, fillBox, group, lin, luminance, mix, para, rad, readable, shadow, text } from "./draw/core";
import { type Shot, coverPhoto, coverShots, frost } from "./draw/photos";
import { circle } from "./draw/shapes";
import { drawProfile } from "./avatar";
import { nameLook, planExtras, welcomeKhmer } from "./extras";
import { FEATURES } from "./features";
import { photoIndex } from "./link";
import { ensureFonts, getFont } from "./fonts";
import { type DayTime, getDayTime } from "./time";

/** Pictures for each layer that has some. */
export type SceneImages = Partial<Record<"theme" | "frame" | "profile", Art>> & { logo?: Picture | null; /** The provinces on the map theme, for those without a photo of their own. */ places?: (Picture | null)[] };
const NO_ART: Art = { photo: null, front: null };
/** The frame around a countdown. Designs saved with one show without it while frames are switched off. */
const frameOf = (d: Design) => (FEATURES.frames ? getFrame(d.frameId) : null);
const placeOf = (id: string) => getTheme(`cambodia-${id}`);
export type RenderKind = "poster" | "profile" | "frame-sample" | "wide";

/** Draws the photo so it covers the box, honouring the user's zoom and position. */
function customBackground(c: Ctx, d: Design, p: Palette, b: Box, shots: Shot[]) {
  const bg = d.background;
  if (bg.kind === "photo" && shots.length) {
    coverShots(c, shots, b);
    fillBox(c, b, alpha(p.bg, bg.dim));
    return;
  }
  if (bg.kind === "solid") return fillBox(c, b, bg.from);
  const a = rad(bg.angle);
  const r = Math.hypot(b.w, b.h) / 2;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  fillBox(c, b, lin(c, cx - Math.sin(a) * r, cy + Math.cos(a) * r, cx + Math.sin(a) * r, cy - Math.cos(a) * r, [[0, bg.from], [1, bg.to]]));
}

const openWindow = (H: number): FrameWindow => {
  // Keep clear of the story interface on tall images; use more of the height on wide screens, seen from further away
  const v = H > 1500 ? 130 : Math.min(56, H * 0.055);
  return { path: (c) => c.rect(0, 0, 1000, H), bleed: { x: 0, y: 0, w: 1000, h: H }, safe: { x: 52, y: v, w: 896, h: H - v * 2 } };
};

function inWindow(c: Ctx, win: FrameWindow, fn: () => void) {
  const cx = win.bleed.x + win.bleed.w / 2, cy = win.bleed.y + win.bleed.h / 2;
  group(c, () => {
    c.translate(cx, cy);
    c.rotate(rad(win.rotate ?? 0));
    c.translate(-cx, -cy);
    c.beginPath();
    win.path(c);
    c.clip();
    fn();
  });
}

/** Frames are made for upright and square pictures, so on a wide screen a framed countdown stands in the middle of its own scenery. */
function drawFramedWide(c: Ctx, H: number, d: Design, time: DayTime, shots: Shot[], scenes: SceneImages) {
  const all = { x: 0, y: 0, w: 1000, h: H };
  const p = { ...themeOf(d).palette, ...d.colors.theme };
  fillBox(c, all, p.bg);
  const pic = d.background.kind === "photo" && shots.length ? shots[0] : scenes.theme?.photo && { img: scenes.theme.photo, photo: { src: "", zoom: 1, x: 0, y: 0 } };
  if (pic) coverPhoto(c, pic.img, pic.photo, all);
  frost(c, () => c.rect(-2, -2, 1004, H + 4), "rgba(0,0,0,.35)");
  const s = H * 0.96, x = (1000 - s) / 2, y = (H - s) / 2;
  shadow(c, 30, "rgba(0,0,0,.55)", 0, 6, () => fillBox(c, { x, y, w: s, h: s }, p.bg));
  group(c, () => {
    c.beginPath();
    c.rect(x, y, s, s);
    c.clip();
    c.translate(x, y);
    c.scale(s / 1000, s / 1000);
    drawPoster(c, 1000, d, time, shots, scenes);
  });
}

function drawPoster(c: Ctx, H: number, d: Design, time: DayTime, shots: Shot[], scenes: SceneImages) {
  if (H < 850 && frameOf(d)) return drawFramedWide(c, H, d, time, shots, scenes);
  const scene = scenes.theme ?? NO_ART;
  const theme = themeOf(d);
  const frame = frameOf(d);
  const t = resolveText(d, time.now);
  const win = frame?.window(H) ?? openWindow(H);
  const frameArgs = frame && { H, p: { ...frame.palette, ...d.colors.frame }, ...frame.fonts, time, text: t, art: scenes.frame ?? NO_ART };
  if (frame && frameArgs) group(c, () => frame.back(c, frameArgs));
  inWindow(c, win, () => {
    const { bleed } = win;
    const p = { ...theme.palette, ...d.colors.theme };
    // Themes with a landmark leave it free on wide screens: the words get an upright column on the left
    const beside = !!theme.beside && !frame && H < 800 && d.background.kind === "theme";
    const column = beside ? { ...win.safe, w: Math.min(win.safe.h * 0.8, 440) } : win.safe;
    const extras = planExtras(c, d, time, [t.nameA, t.nameB], p, column, scenes.logo, win.safe);
    const safe = extras.room;
    const words = extras.styled ? { ...t, nameA: "", nameB: "" } : t;
    c.save();
    const k = Math.min(safe.w, safe.h) / 1000;
    const artH = Math.min(1650, safe.h / k);
    const ox = safe.x + (safe.w - 1000 * k) / 2;
    const oy = safe.y + (safe.h - artH * k) / 2;
    c.translate(ox, oy);
    c.scale(k, k);
    // Overscan by a hair so antialiasing never shows a seam at the window edge
    const area = { x: (bleed.x - ox) / k - 2, y: (bleed.y - oy) / k - 2, w: bleed.w / k + 4, h: bleed.h / k + 4 };
    const inside = !!theme.photoInside && d.background.kind === "photo" && !!shots.length;
    const custom = !inside && d.background.kind !== "theme" && (d.background.kind !== "photo" || !!shots.length);
    const args = { H: artH, bleed: area, beside, p, display: getFont(d.fontId)?.spec ?? theme.fonts.display, body: theme.fonts.body, time, text: words, hasPhoto: custom && d.background.kind === "photo",
      under: safe.y + safe.h < win.safe.y + win.safe.h - 1 ? (win.safe.y + win.safe.h - oy) / k : undefined,
      photo: scene.photo,
      cut: custom ? null : scene.front,
      own: inside ? (box: Box) => coverShots(c, shots, box) : undefined,
      link: theme.link ? d.link.places.map((id, i) => {
        const shot = shots[photoIndex(d.link, i as 0 | 1)], pic = scenes.places?.[i], [fx, fy] = placeOf(id).scene?.focus ?? [0.5, 0.5];
        return { id, who: i ? t.nameB : t.nameA, paint: shot ? (box: Box) => coverPhoto(c, shot.img, shot.photo, box, true) : pic ? (box: Box) => coverPhoto(c, pic, { src: "", zoom: 1, x: fx * 2 - 1, y: fy * 2 - 1 }, box) : undefined, credit: shot || !pic ? undefined : placeOf(id).credit };
      }) : undefined,
      hasPortrait: !!theme.portrait && !!shots.length && d.background.kind !== "photo",
      frost: (path: () => void, tint: string) => frost(c, path, tint),
      scene: (layer: "photo" | "front" = "photo") => {
        // A cut-out only makes sense in front of its own photo
        const pic = layer === "front" && custom ? null : scene[layer];
        if (!pic) return;
        const [fx, fy] = theme.scene?.focus ?? [0.5, 0.5];
        coverPhoto(c, pic, { src: "", zoom: 1, x: fx * 2 - 1, y: fy * 2 - 1 }, area);
      },
    };
    group(c, () => (custom ? customBackground(c, d, p, area, shots) : theme.background(c, args)));
    group(c, () => {
      if (args.hasPhoto) {
        // Halo in the theme colour keeps type readable over any picture
        c.shadowColor = alpha(p.bg, 0.95);
        c.shadowBlur = 20 * Math.hypot(c.getTransform().a, c.getTransform().b);
      }
      theme.draw(c, args);
    });
    // Wide screens leave room beside the layout when it has no place of its own for a portrait
    const side = area.x + area.w - 1000;
    const spot = args.hasPortrait && (theme.portrait?.(args) ?? (side > 240 ? { x: 1000 + side / 2, y: artH / 2, r: Math.min(side * 0.4, 230) } : null));
    if (spot) {
      const { x, y, r } = spot;
      shadow(c, 44, "rgba(0,0,0,.5)", 0, 12, () => fill(c, "#ffffff", () => circle(c, x, y, r)));
      group(c, () => { c.beginPath(); circle(c, x, y, r - 5); c.clip(); coverShots(c, shots, { x: x - r, y: y - r, w: r * 2, h: r * 2 }); });
    }
    c.restore();
    extras.paint();
  });
  if (frame && frameArgs) group(c, () => frame.front(c, frameArgs));
}

/** The frame on its own, around a quiet clock, so its structure is what you notice. */
function drawFrameSample(c: Ctx, H: number, d: Design, time: DayTime, scenes: SceneImages) {
  const frame = getFrame(d.frameId) as FrameDef | null;
  if (!frame) return drawPoster(c, H, d, time, [], scenes);
  const p = { ...frame.palette, ...d.colors.frame };
  const args = { H, p, ...frame.fonts, time, text: resolveText(d, time.now), art: scenes.frame ?? NO_ART };
  const win = frame.window(H);
  group(c, () => frame.back(c, args));
  inWindow(c, win, () => {
    const b = win.bleed;
    const base = luminance(p.accent) > 0.75 ? p.bg2 : mix(p.accent, p.bg, 0.12);
    fillBox(c, b, frame.place
      ? lin(c, 0, b.y, 0, b.y + b.h, [[0, mix(p.bg2, p.bg, 0.55)], [1, p.bg2]])
      : lin(c, b.x, b.y, b.x + b.w, b.y + b.h, [[0, mix(base, "#ffffff", 0.3)], [1, mix(base, p.ink, 0.35)]]));
    const cx = win.safe.x + win.safe.w / 2, cy = win.safe.y + win.safe.h / 2;
    const col = readable(frame.place ? mix(p.bg2, p.bg, 0.3) : base);
    digits(c, `${time.hh}:${time.mm}:${time.ss}`, cx, cy, { font: frame.fonts.display, size: 170, color: col, max: win.safe.w * 0.88 });
    text(c, "left in today", cx, cy + 140, { font: frame.fonts.body, size: 44, color: col, align: "center" });
  });
  group(c, () => frame.front(c, args));
}

/** Landscape link card: square countdown on the left, avatar and words on the right. */
function drawWide(c: Ctx, W: number, H: number, d: Design, time: DayTime, shots: Shot[], scene: SceneImages) {
  const theme = themeOf(d);
  const p = { ...theme.palette, ...d.colors.theme };
  const t = resolveText(d, time.now);
  const col = readable(p.bg);
  fillBox(c, { x: 0, y: 0, w: W, h: H }, p.bg);
  group(c, () => { c.beginPath(); c.rect(0, 0, H, H); c.clip(); c.scale(H / 1000, H / 1000); drawPoster(c, 1000, d, time, shots, scene); });
  const x = H + (W - H) / 2;
  const w = W - H - 90;
  const r = Math.min(H * 0.17, w * 0.24);
  const cy = H * 0.12 + r;
  shadow(c, 30, "rgba(0,0,0,.4)", 0, 8, () => fill(c, "#ffffff", () => circle(c, x, cy, r + 7)));
  group(c, () => { c.beginPath(); circle(c, x, cy, r); c.clip(); c.translate(x - r, cy - r); c.scale((r * 2) / 1000, (r * 2) / 1000); drawProfile(c, d, time, shots, scene.profile ?? NO_ART); });
  const display = getFont(d.fontId)?.spec ?? theme.fonts.display;
  const y = cy + r + 34;
  const h = para(c, t.headline, x, y, { font: display, size: H * 0.092, color: col, width: w, lines: 2, align: "center", lh: 1.08 });
  para(c, t.message, x, y + h + 18, { font: theme.fonts.body, size: H * 0.046, color: col, width: w, lines: 3, align: "center" });
  text(c, `${theme.place ?? getCategory(d.category).label}, ${time.month} ${time.day}`, x, H - 40, { font: theme.fonts.body, size: H * 0.04, color: col, align: "center", max: w });
}

export interface RenderOptions { kind: RenderKind; design: Design; now: Date; shots: Shot[]; scene?: SceneImages; circle?: boolean }

/** Paints a design over the whole canvas. Preview and export both come through here. */
export function renderDesign(c: Ctx, w: number, h: number, o: RenderOptions) {
  const time = getDayTime(o.now);
  const scene = o.scene ?? {};
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, w, h);
  c.imageSmoothingQuality = "high";
  group(c, () => {
    if (o.kind === "wide") {
      const k = h / 630;
      c.scale(k, k);
      return drawWide(c, w / k, 630, o.design, time, o.shots, scene);
    }
    c.scale(w / 1000, w / 1000);
    if (o.kind === "profile") {
      if (o.circle) { c.beginPath(); circle(c, 500, 500, 500); c.clip(); }
      drawProfile(c, o.design, time, o.shots, scene.profile ?? NO_ART);
    } else if (o.kind === "frame-sample") drawFrameSample(c, (1000 * h) / w, o.design, time, scene);
    else drawPoster(c, (1000 * h) / w, o.design, time, o.shots, scene);
  });
}

/** Loads every font the design can touch. */
export function prepareFonts(d: Design) {
  const defs = [themeOf(d), getFrame(d.frameId), getProfile(d.profileId)];
  const families = defs.flatMap((x) => (x ? [x.fonts.display.family, x.fonts.body.family] : []));
  const custom = getFont(d.fontId);
  if (custom) families.push(custom.spec.family);
  const extra = defs.flatMap((x) => x?.extraFont ?? []);
  families.push(...extra.map((x) => x.spec.family));
  // The welcome has to be ready before midnight strikes
  families.push("Moul", "Space Grotesk");
  for (const x of defs) { const look = x && nameLook(d, x); if (look) families.push(look.font.family, look.khmer.family); }
  return ensureFonts(families, welcomeKhmer(2027) + Object.values(d.text).join("") + d.milestone.label + extra.map((x) => x.sample).join(""));
}

/** Everything a design needs before it can be painted. Missing pictures degrade to flat colour. */
export async function prepareDesign(d: Design, kind: RenderKind, width: number): Promise<{ shots: Shot[]; scene: SceneImages }> {
  const uses = { theme: kind === "poster" || kind === "wide", frame: kind !== "profile", profile: kind === "profile" || kind === "wide" };
  const pick = (src?: string) => (src ? loadImage(width <= 760 ? src.replace(".webp", "-sm.webp") : src) : null);
  const safe = (job: Promise<HTMLImageElement> | null) => Promise.resolve(job).catch(() => null);
  const art = async (on: boolean, s?: Scene): Promise<Art> => {
    const [photo, front] = await Promise.all([safe(on ? pick(s?.src) : null), safe(on ? pick(s?.front) : null)]);
    return { photo, front };
  };
  const linked = uses.theme && themeOf(d).link ? d.link.places : [];
  const [shots, theme, frame, profile, logo, places] = await Promise.all([
    Promise.all(d.photos.map(async (photo): Promise<Shot[]> => { const img = await safe(loadImage(photo.src)); return img ? [{ img, photo }] : []; })).then((all) => all.flat()),
    art(uses.theme, themeOf(d).scene), art(uses.frame, getFrame(d.frameId)?.scene), art(uses.profile, getProfile(d.profileId).scene),
    safe(kind !== "profile" && d.logo ? loadImage(d.logo.src) : null),
    Promise.all(linked.map((id) => safe(pick(placeOf(id).scene?.src)))),
    prepareFonts(d),
  ]);
  return { shots, scene: { theme, frame, profile, logo, places } };
}

const images = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(src: string): Promise<HTMLImageElement> {
  let job = images.get(src);
  if (!job) {
    job = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => { images.delete(src); reject(new Error("The photo could not be read.")); };
      img.src = src;
    });
    if (images.size > 80) images.delete(images.keys().next().value!);
    images.set(src, job);
  }
  return job;
}
