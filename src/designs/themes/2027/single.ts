import { alpha, digits, fillBox, lin, para, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, onPhoto, shade, small, units, namesOf, yearOf } from "./kit";

/** The year stands behind the peak: photo, type, then the mountain again on top. */
export const single2027: ThemeDef = {
  id: "2027-single", collection: "2027", category: "single",
  name: "Summit",
  description: "The year rises behind the Matterhorn at dusk. Next year is a climb, and you like climbing.",
  tags: ["mountain", "sunset", "bold", "nature"],
  scene: { src: "/scenes/matterhorn.webp", front: "/scenes/matterhorn-front.webp", focus: [0.33, 0.5] },
  words: { headline: "Next year, higher", message: "Leave the heavy things at base camp." },
  palette: { bg: "#1B1630", bg2: "#F58E86", ink: "#FFFFFF", accent: "#FFD9C7", accent2: "#0C0A18" },
  fonts: { display: { family: "Anton" }, body: { family: "Space Grotesk", weight: 500 } },
  portrait: ({ H, text: t }) => ({ x: 884, y: H - (t.milestone ? 404 : 352), r: 112 }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg], [0.6, a.p.bg2], [1, a.p.bg]]));
    a.scene();
    shade(c, a, "top", 0.3, a.p.accent2, 0.5);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    const width = a.hasPortrait ? 730 : 940;
    small(c, time.dateLong, 0, 34, body, p.ink);
    small(c, namesOf(a), 1000, 34, body, p.ink, "right");
    // Between the date and the words, also when a logo or the welcome takes some of the height
    const foot = H - (t.milestone ? 58 : 6) - 226 - 34 - 45 - 10 - 95;
    const size = Math.min(640, H * 0.52, (foot - 60) / 0.93);
    const y = Math.min(Math.max(onPhoto(a, 0.335), 60 + size * 0.44), foot - size * 0.48);
    digits(c, yearOf(a), 500, y, { font: display, size, max: 1010, color: lin(c, 0, y - 260, 0, y + 260, [[0, p.ink], [1, p.accent]]) });
    a.scene("front");
    shade(c, a, "bottom", 0.56, p.accent2, 0.94);

    const list = units(a);
    const col = 1000 / list.length;
    const base = H - (t.milestone ? 58 : 6);
    const top = base - 226;
    list.forEach(([n, l], i) => {
      const x = i * col;
      fillBox(c, { x, y: top, w: col - 28, h: 3 }, alpha(p.ink, 0.55));
      digits(c, n, x, top + 98, { font: display, size: 172, color: p.ink, align: "left", max: col - 40 });
      text(c, l, x, base, { font: body, size: 32, color: p.accent });
    });
    const h = para(c, t.message, 0, top - 34, { font: body, size: 37, color: p.accent, width: Math.min(760, width), lines: 2, anchor: "bottom" });
    para(c, headlineOf(a), 0, top - 34 - h - 10, { font: display, size: 92, color: p.ink, width, lines: 2, lh: 1.08, anchor: "bottom" });
    small(c, t.milestone, 0, H - 2, body, p.accent, "left", 32, 1000);
  },
};
