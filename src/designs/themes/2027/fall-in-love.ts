import { alpha, digits, lin, shadow } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { shade, yearOf } from "./kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, standing, topLine } from "./photo";

const STAND: Stand = { at: 0.54, keep: 0.62, above: 0.42 };

/** Red roses after rain, on black. The year stands behind the flowers. */
export const fallInLove2027: ThemeDef = {
  id: "2027-fall-in-love", collection: "2027", category: "fall-in-love",
  name: "Red Roses",
  description: "Real roses, still wet from the rain, with the year standing behind them.",
  tags: ["roses", "flowers", "red", "elegant", "dark"],
  scene: { src: "/scenes/love/roses.webp", front: "/scenes/love/roses-front.webp", focus: [0.54, 0.5] },
  words: { headline: "I fell, and I stayed", message: "One more midnight, and I still choose you." },
  palette: { bg: "#1B1218", bg2: "#7E0F1E", ink: "#FFF3EE", accent: "#FF9A94", accent2: "#0E090C" },
  fonts: { display: { family: "Bodoni Moda", weight: 600 }, body: { family: "Jost", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.54);
    stand(c, a, STAND, "#221820", a.p.accent2);
    shade(c, a, "bottom", 0.5, a.p.accent2, 0.96);
  },
  draw(c, a) {
    const { H, p, display, time } = a;
    topLine(c, a, time.dateLong);
    const box = !a.beside && a.photo && !a.hasPhoto ? standing(a, a.photo, STAND) : null;
    const y = Math.max(a.hasPortrait ? 390 : 262, box ? Math.min(box.y + box.h * 0.25, H * 0.34) : H * 0.24);
    shadow(c, 40, alpha(p.accent2, 0.6), 0, 8, () => digits(c, yearOf(a), 500, y, { font: display, size: 460, max: 1010, color: lin(c, 0, y - 160, 0, y + 170, [[0, p.ink], [1, p.accent]]) }));
    if (box && a.cut) c.drawImage(a.cut, box.x, box.y, box.w, box.h);
    if (box) shade(c, a, "bottom", 0.42, p.accent2, 0.92);
    closing(c, a, { align: "center", numSize: 138, head: { ...display, style: "italic" }, headSize: 78 });
  },
};
