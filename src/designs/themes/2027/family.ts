import { alpha, at, digits, fillBox, lin, para, stroke, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, onPhoto, shade, small, units, namesOf, yearOf } from "./kit";

/** Four digits of different heights setting behind layered ridges, like a family portrait. */
export const family2027: ThemeDef = {
  id: "2027-family", collection: "2027", category: "family",
  name: "Golden Range",
  description: "The year settles behind amber ridges, each digit its own height. Like a family photo.",
  tags: ["mountain", "golden hour", "warm", "nature"],
  scene: { src: "/scenes/amber.webp", front: "/scenes/amber-front.webp", focus: [0.42, 0.5] },
  words: { headline: "Everyone home by midnight", message: "Same people, same table, brand new year." },
  palette: { bg: "#7A3A06", bg2: "#F7A81F", ink: "#FFF7E6", accent: "#FFE2A3", accent2: "#2A1203" },
  fonts: { display: { family: "Fraunces", weight: 900 }, body: { family: "Nunito", weight: 700 } },
  portrait: () => ({ x: 892, y: 172, r: 104 }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg], [0.5, a.p.bg2], [1, a.p.accent2]]));
    a.scene();
    shade(c, a, "top", 0.4, a.p.accent2, 0.6);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    const y = Math.max(onPhoto(a, 0.475), 370);
    [[124, -34, 420], [376, 34, 366], [612, -4, 392], [862, -58, 440]].forEach(([x, dy, size], i) =>
      at(c, x, y + dy, 0, () => digits(c, yearOf(a)[i], 0, 0, { font: display, size, color: lin(c, 0, -190, 0, 170, [[0, p.ink], [1, p.accent]]) })));
    a.scene("front");
    shade(c, a, "bottom", 0.42, p.accent2, 0.92);
    small(c, namesOf(a), 1000, 40, body, p.ink, "right", 34, 420);
    small(c, `${time.month} ${time.day}`, 0, 40, body, p.ink, "left", 34);
    para(c, headlineOf(a), 0, 66, { font: display, size: 78, color: p.ink, width: a.hasPortrait ? 740 : 900, lines: 2, lh: 1.08 });

    const list = units(a);
    const gap = 22;
    const w = (1000 - gap * (list.length - 1)) / list.length;
    const ty = H - (t.milestone ? 334 : 292);
    list.forEach(([n, l], i) => {
      const x = i * (w + gap);
      const tile = () => c.roundRect(x, ty, w, 190, 32);
      a.frost(tile, alpha(p.accent2, 0.42));
      stroke(c, alpha(p.accent, 0.5), 2, tile);
      digits(c, n, x + w / 2, ty + 78, { font: display, size: 122, color: p.ink, max: w - 40 });
      text(c, l, x + w / 2, ty + 166, { font: body, size: 32, color: p.accent, align: "center" });
    });
    para(c, [t.message, t.milestone].filter(Boolean).join("\n"), 0, H - 2, { font: body, size: 35, color: p.ink, width: 1000, lines: t.milestone ? 3 : 2, anchor: "bottom", lh: 1.22 });
  },
};
