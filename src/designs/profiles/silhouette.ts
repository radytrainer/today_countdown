import { type Ctx, alpha, fillBox, group, lin, shadow, stroke } from "@/lib/draw/core";
import { circle, glow } from "@/lib/draw/shapes";
import type { Picture, ProfileArgs } from "../types";
import { MOUL, around, sign } from "./kit";

/* Shared by the avatars made from sunset silhouettes. */

/** Places a picture and mirrors its sky above it when it does not reach the top. `plain` stretches the top edge instead, for people who stand close to it. */
export function backdrop(c: Ctx, img: Picture | null, x: number, y: number, w: number, plain = false) {
  if (!img) return;
  const h = (img.height / img.width) * w;
  if (y > 0 && plain) c.drawImage(img, 0, 0, img.width, 1, x, 0, w, y + 2);
  else if (y > 0) group(c, () => { c.translate(0, y * 2); c.scale(1, -1); c.drawImage(img, x, y, w, h); });
  c.drawImage(img, x, y, w, h);
}

/** The ground runs into plain dark, with the words on it. */
export function words(c: Ctx, { p, body, text: t }: ProfileArgs, word: string, from: number, w = 540) {
  fillBox(c, { x: 0, y: from, w: 1000, h: 1000 - from }, lin(c, 0, from, 0, 850, [[0, alpha(p.bg2, 0)], [0.6, alpha(p.bg2, 0.86)], [1, p.bg2]]));
  sign(c, word, t.caption, { font: MOUL, body, color: p.accent, sub: p.ink, halo: p.bg2, y: 806, h: 126, w });
}

/** The user's photos in a round sun. Returns false, and draws nothing, without photos. */
export function sunPhoto(c: Ctx, { p, photo, photos }: ProfileArgs, x: number, y: number, r: number) {
  if (!photos) return false;
  glow(c, x, y, r * 1.8, p.accent, 0.55);
  photo(() => circle(c, x, y, r), around(x, y, r));
  shadow(c, 18, alpha(p.bg2, 0.6), 0, 3, () => stroke(c, p.ink, 9, () => circle(c, x, y, r)));
  return true;
}
