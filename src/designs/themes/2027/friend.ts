import { alpha, digits, fill, fillBox, group, lin, measure, para, text } from "@/lib/draw/core";
import { sparkle } from "@/lib/draw/shapes";
import type { ThemeDef } from "../../types";
import { headlineOf, namesOf, onPhoto, shade, units, yearOf } from "./kit";

/** Festival poster: running tape on top, a clock as wide as the page below. */
export const friend2027: ThemeDef = {
  id: "2027-friend", collection: "2027", category: "friend",
  name: "Midnight Crew",
  description: "Arms up, sky on fire. A festival poster for the people you count down with.",
  tags: ["fireworks", "party", "night", "loud"],
  scene: { src: "/scenes/fireworks.webp", focus: [0.5, 0.5] },
  words: { headline: "Nobody goes home early", message: "Lose your voice by 00:01." },
  palette: { bg: "#06161A", bg2: "#0E3A40", ink: "#FFFFFF", accent: "#E4FF4F", accent2: "#071013" },
  fonts: { display: { family: "Space Grotesk", weight: 700 }, body: { family: "Space Grotesk", weight: 500 } },
  portrait: (a) => ({ x: 492, y: onPhoto(a, 0.345), r: 128 }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg], [1, a.p.bg2]]));
    a.scene();
    shade(c, a, "top", 0.36, a.p.accent2, 0.85);
    shade(c, a, "bottom", 0.62, a.p.accent2, 1);
  },
  draw(c, a) {
    const { H, bleed: b, p, display, body, time, text: t } = a;
    // Running tape
    const th = 104;
    group(c, () => {
      fillBox(c, { x: b.x, y: 0, w: b.w, h: th }, p.accent);
      const w = measure(c, yearOf(a), display, 78, -0.03) + 86;
      for (let x = b.x - 60; x < b.x + b.w; x += w) {
        text(c, yearOf(a), x, th / 2, { font: display, size: 78, color: p.accent2, ls: -0.03, baseline: "mid" });
        fill(c, p.accent2, () => sparkle(c, x + w - 45, th / 2, 27));
      }
    });
    text(c, `${time.day} ${time.month}`, 0, th + 56, { font: body, size: 36, color: p.ink });
    text(c, namesOf(a, " + "), 1000, th + 56, { font: body, size: 36, color: p.ink, align: "right", max: 600 });

    const list = units(a);
    const y = H - (t.milestone ? 66 : 20);
    const str = list.map(([n]) => n).join(":");
    text(c, list.map(([, l]) => l).join(" / "), 0, y, { font: body, size: 34, color: p.accent });
    digits(c, str, 500, y - 152, { font: display, size: 320, color: p.accent, max: 1012, sep: 0.42 });
    const top = y - (list.length > 3 ? 270 : 300);
    const h = para(c, t.message, 0, top, { font: body, size: 38, color: p.ink, width: 800, lines: 2, anchor: "bottom" });
    para(c, headlineOf(a), 0, top - h - 8, { font: display, size: 104, color: p.ink, width: 960, lines: 2, lh: 0.98, anchor: "bottom", ls: -0.03 });
    text(c, t.milestone, 0, H - 4, { font: body, size: 32, color: alpha(p.ink, 0.9), max: 1000 });
  },
};
