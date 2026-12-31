import { getProfile } from "@/designs/registry";
import type { Art, ProfileArgs, ProfileDef } from "@/designs/types";
import { khmerIn } from "@/designs/themes/cambodia/landmark";
import { type Design, resolveText } from "./design";
import { type Box, type Ctx, alpha, fillBox, group, lin, luminance, mix, radial, shadow, stroke, text } from "./draw/core";
import { type Shot, coverPhoto, coverShots, frost } from "./draw/photos";
import { circle } from "./draw/shapes";
import { nameLook, namePlate } from "./extras";
import { getFont } from "./fonts";
import type { DayTime } from "./time";

/** Stands for a caption that a styled name replaces. */
const BLANK = "\u00a0";
/** These keep words in a place of their own, where a name plate has no room. */
const OWN_PLACE = /^profile-(cambodia-.+|crush|family|friend|in-relationship)$/;
const ALL: Box = { x: 0, y: 0, w: 1000, h: 1000 };

/** Paints on a separate sheet of the same size, then hands it back to be laid over the canvas. */
function sheet(c: Ctx, paint: (s: Ctx) => void): HTMLCanvasElement {
  const el = document.createElement("canvas");
  el.width = c.canvas.width;
  el.height = c.canvas.height;
  const s = el.getContext("2d")!;
  s.imageSmoothingQuality = "high";
  s.setTransform(c.getTransform());
  paint(s);
  return el;
}
const lay = (c: Ctx, el: HTMLCanvasElement, mode: GlobalCompositeOperation = "source-over") => group(c, () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = mode; c.drawImage(el, 0, 0); });
/** Keeps what is already painted only where the gradient is opaque. */
const keep = (c: Ctx, g: CanvasGradient) => group(c, () => { c.globalCompositeOperation = "destination-in"; fillBox(c, { x: -500, y: -500, w: 2000, h: 2000 }, g); });

/** Status or place in Khmer and the user's words, on a dark foot that hides whatever was there. */
function foot(c: Ctx, def: ProfileDef, a: ProfileArgs, from: number) {
  const named = a.text.caption === BLANK;
  const { p } = a;
  const dark = luminance(p.bg2) < 0.12 ? p.bg2 : luminance(p.bg) < 0.12 ? p.bg : mix(p.bg2, "#000000", 0.82);
  const light = (x: string) => (luminance(x) > 0.3 ? x : mix(x, "#ffffff", 0.75));
  const word = def.sign?.word ?? def.extraFont?.sample ?? def.name;
  const under = a.text.caption || (def.sign && (a.text.nameA || def.sign.under)) || "";
  fillBox(c, { x: 0, y: from, w: 1000, h: 1000 - from }, lin(c, 0, from, 0, 790, [[0, alpha(dark, 0)], [0.6, alpha(dark, 0.7)], [1, dark]]));
  shadow(c, 26, alpha(dark, 0.95), 0, 3, () => {
    khmerIn(c, word, 500, named ? 794 : 818, [...word].length > 20 ? 680 : 540, named ? 108 : 122, def.extraFont?.spec ?? a.display, light(p.accent));
    text(c, under, 500, 930, { font: a.body, size: 48, color: light(p.ink), align: "center", max: 400 });
  });
}

/** Unless the design says otherwise, its own words move down behind the foot. */
const placed = (def: ProfileDef, scene: (s: Ctx) => void) => (s: Ctx) => group(s, () => {
  const [k, x, y] = def.photoStyle?.scene ?? [1.25, -125, -25];
  s.translate(x, y);
  s.scale(k, k);
  scene(s);
});

/** Only the dark figures of a sunset picture; its sky becomes transparent. */
function figures(c: Ctx, dark: number, paint: (s: Ctx) => void) {
  const el = document.createElement("canvas");
  const n = el.width = el.height = Math.min(1000, Math.round(1000 * Math.hypot(c.getTransform().a, c.getTransform().b)));
  const s = el.getContext("2d", { willReadFrequently: true })!;
  s.imageSmoothingQuality = "high";
  s.scale(n / 1000, n / 1000);
  paint(s);
  const px = s.getImageData(0, 0, n, n), d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = Math.max(d[i], d[i + 1] * 1.1, d[i + 2]);
    d[i + 3] = d[i + 3] * Math.min(1, Math.max(0, (dark - l) / 46));
  }
  s.putImageData(px, 0, 0);
  return el;
}

/** Two people side by side melt into each other in the middle; one fills the box; more share it. */
function crowd(c: Ctx, shots: Shot[], box: Box) {
  if (shots.length !== 2) return group(c, () => { c.beginPath(); c.rect(box.x, box.y, box.w, box.h); c.clip(); coverShots(c, shots, box, {}, true); });
  shots.forEach(({ img, photo }, i) => {
    const half = { x: box.x + (i ? box.w * 0.44 : 0), y: box.y, w: box.w * 0.56, h: box.h };
    lay(c, sheet(c, (s) => {
      s.beginPath();
      s.rect(half.x, half.y, half.w, half.h);
      s.clip();
      coverPhoto(s, img, photo, half, true);
      if (i) keep(s, lin(s, half.x, 0, half.x + box.w * 0.12, 0, [[0, "rgba(0,0,0,0)"], [1, "#000"]]));
    }));
  });
}

/** The user's photos, large, with edges that dissolve into the artwork. */
function blend(c: Ctx, def: ProfileDef, a: ProfileArgs, shots: Shot[], scene: (s: Ctx) => void) {
  const { p } = a;
  if (def.photoStyle?.figures) {
    // The photo is the whole sky, the evening light falls on it, and the figures stand in front
    crowd(c, shots, { x: 0, y: -70, w: 1000, h: 900 });
    group(c, () => { c.globalCompositeOperation = "soft-light"; fillBox(c, ALL, alpha(p.accent, 0.35)); });
    fillBox(c, ALL, lin(c, 0, 530, 0, 770, [[0, alpha(p.accent2, 0)], [0.55, alpha(mix(p.accent2, p.accent, 0.4), 0.72)], [1, alpha(p.accent, 0.95)]]));
    const [from, to, dark = 96] = def.photoStyle.figures;
    const cut = figures(c, dark, (s) => {
      placed(def, scene)(s);
      keep(s, lin(s, 0, from, 0, to, [[0, "rgba(0,0,0,0)"], [1, "#000"]]));
      // The picture stops short of the edges
      const [k, x] = def.photoStyle?.scene ?? [1, 0, 0];
      keep(s, lin(s, x, 0, x + 1000 * k, 0, [[0, "rgba(0,0,0,0)"], [0.09, "#000"], [0.91, "#000"], [1, "rgba(0,0,0,0)"]]));
    });
    c.drawImage(cut, 0, 0, 1000, 1000);
    return foot(c, def, a, 690);
  }
  placed(def, scene)(c);
  const [x0, y, r0] = def.photoStyle?.at ?? [500, 390, 430];
  // Two faces need more width, so they move towards the middle
  const pair = shots.length === 2, x = pair ? x0 + (500 - x0) * 0.4 : x0, r = pair ? 480 : r0;
  lay(c, sheet(c, (s) => {
    crowd(s, shots, { x: x - r, y: y - r, w: r * 2, h: r * 2 });
    keep(s, radial(s, x, y, r * 0.5, r, [[0, "#000"], [0.3, pair ? "#000" : "rgba(0,0,0,.9)"], [0.55, pair ? "rgba(0,0,0,.85)" : "rgba(0,0,0,.55)"], [0.8, pair ? "rgba(0,0,0,.35)" : "rgba(0,0,0,.16)"], [1, "rgba(0,0,0,0)"]]));
  }));
  foot(c, def, a, 600);
}

/** The user's photos, large and sharp, in front of the artwork out of focus. */
function blur(c: Ctx, def: ProfileDef, a: ProfileArgs, shots: Shot[], scene: (s: Ctx) => void) {
  // Not the shift made for a person beside the landmark: here the photo is in the middle
  placed({ ...def, photoStyle: undefined }, scene)(c);
  frost(c, () => c.rect(-2, -2, 1004, 1004), alpha(a.p.bg2, 0.12));
  foot(c, def, a, 560);
  const x = 500, y = 392, r = 338;
  shadow(c, 50, "rgba(0,0,0,.5)", 0, 12, () => { c.fillStyle = a.p.bg2; c.beginPath(); circle(c, x, y, r); c.fill(); });
  group(c, () => { c.beginPath(); circle(c, x, y, r); c.clip(); coverShots(c, shots, { x: x - r, y: y - r, w: r * 2, h: r * 2 }, { view: { x: x - r * 0.9, y: y - r * 0.82, w: r * 1.8, h: r * 1.64 }, rest: a.p.bg2 }, true); });
  stroke(c, luminance(a.p.accent) > 0.3 ? a.p.accent : a.p.ink, 14, () => circle(c, x, y, r));
}

/** Zooms into the design, so its own window for the photos becomes the picture. */
function zoomed(c: Ctx, def: ProfileDef, a: ProfileArgs, [k, x, y]: [number, number, number]) {
  group(c, () => { c.translate(500 - x * k, 400 - y * k); c.scale(k, k); def.draw(c, a); });
  foot(c, def, a, 640);
}

export function drawProfile(c: Ctx, d: Design, time: DayTime, shots: Shot[], art: Art) {
  const def = getProfile(d.profileId);
  // A name the user typed goes on a plate at the foot, unless they wrote a quote for that spot
  const names = [d.text.nameA, d.text.nameB].flatMap((s) => (s?.trim() ? [s] : []));
  const style = names.length && !d.text.caption ? nameLook(d, def) : null;
  if (!style || (OWN_PLACE.test(def.id) && !(shots.length && usesFoot(d, def, shots.length)))) return paintProfile(c, d, def, time, shots, art);
  paintProfile(c, { ...d, text: { ...d.text, caption: BLANK } }, def, time, shots, art);
  const plate = namePlate(c, names, style, { h: 96, max: 440, p: { ...def.palette, ...d.colors.profile }, custom: getFont(d.fontId)?.spec, love: !def.place && names.length > 1 });
  group(c, () => plate.draw(500 - plate.w / 2, 908));
}
const lookOf = (d: Design, def: ProfileDef, photos: number) => { const look = d.photoLook === "auto" ? def.photoStyle?.look ?? "fit" : d.photoLook; return look === "blend" && photos > 2 ? "blur" : look; };
const usesFoot = (d: Design, def: ProfileDef, photos: number) => lookOf(d, def, photos) !== "fit" || !!def.photoStyle?.zoom;

function paintProfile(c: Ctx, d: Design, def: ProfileDef, time: DayTime, shots: Shot[], art: Art) {
  // An avatar about a place only shows words the user typed, never the stock ones of a status
  const t = { ...resolveText(d, time.now), ...(def.place && { nameA: d.text.nameA ?? "", nameB: d.text.nameB ?? "", caption: d.text.caption ?? "" }) };
  const initial = (s: string, fallback: string) => (s.trim() ? [...s.trim()][0].toUpperCase() : fallback);
  const a = initial(t.nameA, initial(t.caption, "T"));
  const args: ProfileArgs = {
    p: { ...def.palette, ...d.colors.profile },
    display: getFont(d.fontId)?.spec ?? def.fonts.display,
    body: def.fonts.body,
    text: t,
    art,
    a,
    b: initial(t.nameB, a),
    photos: shots.length,
    year: time.year,
    photo: (path, box, spot = {}) => {
      const use = spot.only === undefined ? shots : shots.slice(spot.only, spot.only + 1);
      if (!use.length) return false;
      group(c, () => { c.beginPath(); path(); c.clip(); coverShots(c, use, box, spot, true); });
      return true;
    },
  };
  if (!shots.length) return def.draw(c, args);
  // Several faces need the clear picture; feathered edges would swallow the outer ones
  const look = lookOf(d, def, shots.length);
  const scene = (s: Ctx) => def.draw(s, { ...args, photos: 0, photo: () => false });
  if (look === "blur") return blur(c, def, args, shots, scene);
  if (look === "blend") return blend(c, def, args, shots, scene);
  if (def.photoStyle?.zoom) return zoomed(c, def, args, def.photoStyle.zoom);
  def.draw(c, args);
}
