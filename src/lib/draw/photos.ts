import type { PhotoSpot, Picture } from "@/designs/types";
import type { Photo } from "../design";
import { collageCells } from "./collage";
import { type Box, type Ctx, fill, fillBox, group } from "./core";

/** One of the user's photos, decoded. */
export interface Shot { img: Picture; photo: Photo }

/** `lift` keeps the upper part of tall photos, where the face is. */
export function coverPhoto(c: Ctx, img: Picture, photo: Photo, b: Box, lift = false) {
  const k = Math.max(b.w / img.width, b.h / img.height) * photo.zoom;
  const w = img.width * k;
  const h = img.height * k;
  const y = (1 + photo.y) / 2;
  const top = !lift || img.height <= img.width ? y : y < 0.5 ? y * 0.5 : 0.25 + (y - 0.5) * 1.5;
  c.drawImage(img, b.x - ((w - b.w) / 2) * (1 + photo.x), b.y - (h - b.h) * top, w, h);
}

/** Fills a box with the user's photos: one covers it, several share it. */
export function coverShots(c: Ctx, shots: Shot[], box: Box, spot: PhotoSpot = {}, lift = false) {
  const b = (shots.length > 2 && spot.view) || box;
  if (shots.length === 1) return coverPhoto(c, shots[0].img, shots[0].photo, b, lift);
  if (b !== box) fillBox(c, box, spot.rest ?? "#ffffff");
  fillBox(c, b, "#ffffff");
  collageCells(shots.length, b, Math.min(b.w, b.h) * 0.014).forEach((cell, i) => group(c, () => {
    c.beginPath();
    c.rect(cell.x, cell.y, cell.w, cell.h);
    c.clip();
    coverPhoto(c, shots[i].img, shots[i].photo, cell, lift);
  }));
}

/** Frosted glass: a tiny copy of what is already painted, stretched back up inside the path. */
export function frost(c: Ctx, path: () => void, tint: string) {
  const { width, height } = c.canvas;
  let src: HTMLCanvasElement = c.canvas;
  let k = 1;
  // Shrinking in steps averages the pixels, which reads as a smooth blur
  for (const step of [4, 4, 2]) {
    k *= step;
    const small = document.createElement("canvas");
    small.width = Math.max(2, Math.round(width / k));
    small.height = Math.max(2, Math.round(height / k));
    const s = small.getContext("2d");
    if (!s) return;
    s.imageSmoothingQuality = "high";
    s.drawImage(src, 0, 0, small.width, small.height);
    src = small;
  }
  group(c, () => {
    c.beginPath();
    path();
    c.clip();
    group(c, () => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(src, 0, 0, width, height); });
    fill(c, tint, path);
  });
}
