import { alpha, digitHeight, digits, fill, fillBox, para, readable, text } from "@/lib/draw/core";
import { circle } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

/** Swiss poster: three towering rows of numerals split by full-bleed rules. */
export const singleTheme: ThemeDef = {
  id: "theme-single",
  category: "single",
  name: "Main Character",
  description: "A loud Swiss poster with numerals the size of your plans.",
  tags: ["bold", "poster", "confident", "bright"],
  palette: { bg: "#DDF247", bg2: "#FF5530", ink: "#121212", accent: "#FFFFFF", accent2: "#2B3BFF" },
  fonts: { display: { family: "Anton" }, body: { family: "Space Grotesk", weight: 700 } },
  background(c, { bleed, p }) {
    fillBox(c, bleed, p.bg);
  },
  draw(c, { H, bleed, p, display, body, time, text: t }) {
    fill(c, p.bg2, () => circle(c, 850, H * 0.2, 330));
    const top = 96;
    const bottom = H - 150;
    const row = (bottom - top) / 3;
    const size = (row * 0.8) / digitHeight(c, display);
    const rows: [string, string][] = [[time.hh, "hours"], [time.mm, "minutes"], [time.ss, "seconds"]];
    rows.forEach(([n, label], i) => {
      const y = top + row * i;
      fillBox(c, { x: bleed.x, y: y - 3, w: bleed.w, h: 6 }, p.ink);
      const w = digits(c, n, 40, y + row / 2, { font: display, size, color: i === 2 ? p.accent2 : p.ink, align: "left", max: 470 });
      text(c, label, 40 + w + 22, y + row * 0.9, { font: body, size: 26, color: p.ink });
    });
    fillBox(c, { x: bleed.x, y: bottom - 3, w: bleed.w, h: 6 }, p.ink);
    text(c, time.weekday, 40, 62, { font: body, size: 36, color: p.ink });
    text(c, time.dateLong, 960, 62, { font: body, size: 36, color: p.ink, align: "right" });
    para(c, t.headline.toUpperCase(), 610, top + 36, { font: display, size: Math.min(104, (row - 60) / 3.3), color: p.ink, width: 350, lines: 3, lh: 1.08 });
    para(c, t.message, 610, bottom - 32, { font: body, size: 36, color: p.ink, width: 350, lines: 6, anchor: "bottom" });
    text(c, [t.nameA, t.nameB].filter(Boolean).join(" & "), 40, H - 72, { font: display, size: 62, color: p.ink, max: 560, baseline: "mid" });
    // Day meter: one block per hour.
    const cell = 300 / 24;
    for (let i = 0; i < 24; i++) {
      fillBox(c, { x: 660 + i * cell, y: H - 98, w: cell - 3, h: 50 }, i < time.progress * 24 ? p.ink : alpha(readable(p.bg), 0.18));
    }
    text(c, t.milestone, 40, H - 8, { font: body, size: 30, color: p.ink, max: 900 });
  },
};
