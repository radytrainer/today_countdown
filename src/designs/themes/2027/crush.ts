import { alpha, digits, fill, fillBox, lin, para, stroke, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, namesOf, shade, small, units, yearOf } from "./kit";

/** One flower in focus, and a pane of frosted glass that holds the time. */
export const crush2027: ThemeDef = {
  id: "2027-crush", collection: "2027", category: "crush",
  name: "First Bloom",
  description: "A single cherry blossom in focus, everything else a blur. You know the feeling.",
  tags: ["blossom", "glass", "soft", "spring"],
  scene: { src: "/scenes/blossom.webp", focus: [0.5, 0.35] },
  words: { headline: "This is the year I say it", message: "Resolution number one has your name on it." },
  palette: { bg: "#6D6470", bg2: "#F3B3CB", ink: "#FFFFFF", accent: "#FFC9DD", accent2: "#3A1F33" },
  fonts: { display: { family: "Quicksand", weight: 700 }, body: { family: "Quicksand", weight: 600 } },
  portrait: ({ H }) => ({ x: 146, y: Math.max(214, H * 0.17), r: 134 }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, a.bleed.x, a.bleed.y, a.bleed.x + a.bleed.w, a.bleed.y + a.bleed.h, [[0, a.p.bg], [1, a.p.bg2]]));
    a.scene();
    shade(c, a, "top", 0.35, a.p.accent2, 0.5);
    shade(c, a, "bottom", 0.5, a.p.accent2, 0.5);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t } = a;
    small(c, `${time.month} ${time.day}`, 0, 40, body, p.ink, "left", 36);
    small(c, namesOf(a, " + "), 1000, 40, body, p.ink, "right", 36);
    const h = t.milestone ? 470 : 436;
    const y = H - h;
    // The year peeks over the top edge of the glass
    digits(c, yearOf(a), 500, y - 64, { font: display, size: 372, max: 960, color: lin(c, 0, y - 200, 0, y + 40, [[0, p.ink], [1, p.accent]]) });
    const pane = () => c.roundRect(-14, y, 1028, h + 14, 58);
    a.frost(pane, alpha(p.accent2, 0.36));
    stroke(c, lin(c, 0, y, 1000, y + h, [[0, alpha("#ffffff", 0.75)], [0.5, alpha("#ffffff", 0.12)], [1, alpha("#ffffff", 0.45)]]), 3, pane);
    para(c, headlineOf(a), 44, y + (h - (t.milestone ? 288 : 246)) / 2 + 6, { font: display, size: 62, color: p.ink, width: 912, lines: 2, lh: 1.06, anchor: "middle" });

    const list = units(a);
    const w = (912 - 20 * (list.length - 1)) / list.length;
    const py = H - (t.milestone ? 288 : 246);
    list.forEach(([n, l], i) => {
      const x = 44 + i * (w + 20);
      fill(c, alpha("#ffffff", i === list.length - 1 ? 0.92 : 0.2), () => c.roundRect(x, py, w, 146, 40));
      const col = i === list.length - 1 ? p.accent2 : p.ink;
      digits(c, n, x + w / 2, py + 58, { font: display, size: 96, color: col, max: w - 30 });
      text(c, l, x + w / 2, py + 126, { font: body, size: 28, color: col, align: "center" });
    });
    para(c, [t.message, t.milestone].filter(Boolean).join("\n"), 44, H - 28, { font: body, size: 32, color: p.ink, width: 912, lines: t.milestone ? 3 : 2, anchor: "bottom", lh: 1.25 });
  },
};
