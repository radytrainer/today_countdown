import { type Box, type Ctx, type FontSpec, alpha, fontString, group, luminance, shadow, text } from "@/lib/draw/core";
import type { Palette, Picture } from "../../types";
import { CREDITS } from "./credits";
import type { Province } from "./index";

/* Shared by the province frames and avatars. */

export const MOUL: FontSpec = { family: "Moul" };
export const KOULEN: FontSpec = { family: "Koulen" };

const byLight = (p: Palette, list: string[]) => [...list].sort((a, b) => luminance(a) - luminance(b));
/** Darkest and lightest colours of a palette: some provinces are dark on light, most the other way round. */
export const dusk = (p: Palette) => byLight(p, [p.bg, p.accent2])[0];
export const pale = (p: Palette) => byLight(p, [p.bg, p.ink])[1];

/** A Khmer word fitted into a box by its real ink, since marks above and below vary a lot. Centred on (x, y). */
export function khmerIn(c: Ctx, str: string, x: number, y: number, w: number, h: number, font: FontSpec, color: string, align: CanvasTextAlign = "center") {
  let size = 100;
  group(c, () => {
    c.font = fontString(font, 100);
    const m = c.measureText(str);
    size = 100 * Math.min(w / m.width, h / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
  });
  text(c, str, x, y, { font, size, color, align, baseline: "mid" });
}
/** The landmark edge to edge, its highest point at `top`. The ground runs off below. */
export function panorama(c: Ctx, img: Picture | null, d: Province, top: number) {
  if (!img || !d.cut) return;
  const [l, t, r] = d.cut;
  const k = 1006 / ((r - l) * img.width);
  c.drawImage(img, l * img.width, t * img.height, (r - l) * img.width, (1 - t) * img.height, -3, top, 1006, (1 - t) * img.height * k);
}

/** Fills a box with the photo, keeping the landmark in view. */
export function cover(c: Ctx, img: Picture | null, b: Box, [fx, fy]: [number, number]) {
  if (!img) return;
  const k = Math.max(b.w / img.width, b.h / img.height);
  c.drawImage(img, b.x - (img.width * k - b.w) * fx, b.y - (img.height * k - b.h) * fy, img.width * k, img.height * k);
}
/** The useful part of a cut-out, standing on `bottom`, centred on `x`, as large as fits in w by h. */
export function stand(c: Ctx, img: Picture | null, d: Province, x: number, bottom: number, w: number, h: number) {
  if (!img || !d.cut) return;
  const [l, t, r, b] = d.cut;
  const sw = (r - l) * img.width, sh = (b - t) * img.height;
  const k = Math.min(w / sw, h / sh);
  c.drawImage(img, l * img.width, t * img.height, sw, sh, x - (sw * k) / 2, bottom - sh * k, sw * k, sh * k);
}
/** The licences ask for the photographer's name to stay with the picture. */
export function byline(c: Ctx, d: Province, p: Palette, x: number, y: number, align: CanvasTextAlign = "right") {
  const known = CREDITS[d.id];
  if (known) shadow(c, 7, alpha(dusk(p), 0.95), 0, 0, () => text(c, ["Photo: " + known.by, known.license].filter(Boolean).join(", "), x, y, { font: { family: "Space Grotesk", weight: 500 }, size: 17, color: "#ffffff", align, max: 620 }));
}
