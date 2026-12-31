import { alpha, digits, fillBox, lin, para, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, onPhoto, shade, units, yearOf } from "./kit";

/** Film poster. The title sets behind the two leads; the countdown is the premiere date. */
export const inRelationship2027: ThemeDef = {
  id: "2027-in-relationship", collection: "2027", category: "in-relationship",
  name: "The Sequel",
  description: "A film poster at blue hour. You two are the leads, and part two opens at midnight.",
  tags: ["cinema", "ocean", "dusk", "romantic"],
  scene: { src: "/scenes/pair.webp", front: "/scenes/pair-front.webp", focus: [0.49, 0.5] },
  words: { headline: "Part two is even better", message: "Same leads. Bigger adventure. No spoilers." },
  palette: { bg: "#2A3A4E", bg2: "#E8A36B", ink: "#FFF8EF", accent: "#FFC896", accent2: "#0A1017" },
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 300 } },
  portrait: (a) => ({ x: 500, y: onPhoto(a, 0.575), r: 100 }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg], [0.55, a.p.bg2], [0.6, a.p.bg], [1, a.p.accent2]]));
    a.scene();
    shade(c, a, "top", 0.45, a.p.accent2, 0.55);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    const cast = [t.nameA, t.nameB].filter(Boolean);
    cast.forEach((n, i) => text(c, n, cast.length > 1 ? 250 + i * 500 : 500, 46, { font: body, size: 46, color: p.ink, align: "center", max: 440, ls: 0.04 }));
    para(c, headlineOf(a), 500, H * 0.15, { font: { ...display, style: "italic" }, size: 72, color: p.ink, width: 900, lines: 2, align: "center", anchor: "middle", lh: 1.1 });
    const y = Math.max(onPhoto(a, 0.385), H * 0.15 + 215);
    digits(c, yearOf(a), 500, y, { font: display, size: 470, max: 1010, color: lin(c, 0, y - 170, 0, y + 190, [[0, p.ink], [1, p.accent]]) });
    a.scene("front");
    shade(c, a, "bottom", 0.4, p.accent2, 0.96);

    const list = units(a);
    const foot = H - (t.milestone ? 48 : 0);
    const base = foot - Math.max(0, para(c, t.message, 500, foot - 4, { font: body, size: 36, color: p.ink, width: 900, lines: 2, align: "center", anchor: "bottom" }) - 45);
    text(c, time.newYear.arrived ? "Now showing" : "Opens in", 500, base - 268, { font: body, size: 40, color: p.accent, align: "center" });
    digits(c, list.map(([n]) => n).join(":"), 500, base - 180, { font: display, size: 150, color: p.ink, max: 960, sep: 0.42 });
    text(c, list.map(([, l]) => l).join("   "), 500, base - 74, { font: body, size: 32, color: alpha(p.ink, 0.9), align: "center" });
    text(c, t.milestone, 500, H - 2, { font: body, size: 32, color: p.accent, align: "center", max: 960 });
  },
};
