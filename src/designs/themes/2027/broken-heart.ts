import { alpha, digits, fillBox, lin, measure, para, stroke, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, onPhoto, shade, small, units, namesOf, yearOf } from "./kit";

/** Dark sky, one bright gap in it, and the new year printed in the gap. */
export const brokenHeart2027: ThemeDef = {
  id: "2027-broken-heart", collection: "2027", category: "broken-heart",
  name: "The Clearing",
  description: "A storm lifting at the horizon. The old year is crossed out; the new one is written in the light.",
  tags: ["storm", "healing", "dramatic", "sunset"],
  scene: { src: "/scenes/storm.webp", focus: [0.2, 0.5] },
  words: { headline: "It clears from here", message: "You got through every single day of this one." },
  palette: { bg: "#1A0400", bg2: "#F2A23A", ink: "#FFF4E4", accent: "#FF9B3D", accent2: "#260700" },
  fonts: { display: { family: "Syne", weight: 800 }, body: { family: "Syne", weight: 600 } },
  portrait: (a) => { const top = 340, end = onPhoto(a, 0.6) - 100; const r = Math.min(135, (end - top) / 2 - 8); return r < 60 ? null : { x: 1000 - r, y: (top + end) / 2, r }; },
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg], [0.4, a.p.accent], [0.6, a.p.bg2], [0.88, a.p.accent], [0.9, a.p.bg]]));
    a.scene();
    shade(c, a, "top", 0.4, a.p.bg, 0.55);
    shade(c, a, "bottom", 0.3, a.p.bg, 1);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    const w = measure(c, yearOf(a, -1), display, 60);
    text(c, yearOf(a, -1), 0, 48, { font: display, size: 60, color: alpha(p.ink, 0.55) });
    stroke(c, p.accent, 7, () => { c.moveTo(-14, 30); c.lineTo(w + 14, 24); });
    small(c, [namesOf(a), `${time.weekday} ${time.day}`].filter(Boolean).join(" · "), 1000, 44, body, p.ink, "right", 34, 680);
    para(c, headlineOf(a), 0, 96, { font: display, size: 112, color: p.ink, width: 960, lines: 2, lh: 1.02 });
    // Dark type sits directly on the brightest part of the sky
    digits(c, yearOf(a), 500, onPhoto(a, 0.6), { font: display, size: 460, max: 1040, color: p.accent2 });

    const list = units(a);
    const y = H - (t.milestone ? 74 : 26);
    const str = list.map(([n]) => n).join(":");
    digits(c, str, 0, y - 40, { font: display, size: 128, color: p.ink, align: "left", max: 560, sep: 0.4 });
    para(c, t.message, 1000, y + 14, { font: body, size: 30, color: p.ink, width: 390, lines: 5, align: "right", anchor: "bottom", lh: 1.28 });
    text(c, list.map(([, l]) => l).join("  "), 0, y + 34, { font: body, size: 28, color: p.accent, max: 540 });
    small(c, t.milestone, 0, H, body, p.ink, "left", 28, 540);
  },
};
