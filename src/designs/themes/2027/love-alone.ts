import { alpha, digits, fill, fillBox, group, lin, para, radial, text } from "@/lib/draw/core";
import { circle, glow, stars } from "@/lib/draw/shapes";
import type { ThemeDef } from "../../types";
import { headlineOf, small, units, namesOf, yearOf } from "./kit";

/** The full moon is the zero in the year. */
export const loveAlone2027: ThemeDef = {
  id: "2027-love-alone", collection: "2027", category: "love-alone",
  name: "Full Moon",
  description: "A real full moon stands in for the zero. Everything else stays quiet.",
  tags: ["moon", "night", "minimal", "calm"],
  scene: { src: "/scenes/moon.webp", focus: [0.5, 0.5] },
  words: { headline: "The moon stayed up with me", message: "Some years end softly. That counts too." },
  palette: { bg: "#050813", bg2: "#14264A", ink: "#F4F1E8", accent: "#C9D3E6", accent2: "#E9E2CF" },
  fonts: { display: { family: "Jost", weight: 200 }, body: { family: "EB Garamond", weight: 400, style: "italic" } },
  portrait: ({ H }) => ({ x: 348, y: H * 0.36, r: 135 }),
  background(c, { bleed: b, p, photo }) {
    fillBox(c, b, lin(c, 0, b.y, 0, b.y + b.h, [[0, p.bg], [0.45, p.bg2], [1, p.bg]]));
    if (photo) {
      // The left third of the photo is open starfield, which is all a tall poster needs
      const k = Math.max(b.h / photo.height, b.w / (photo.width * 0.37));
      c.globalAlpha = 0.9;
      c.drawImage(photo, 0, 0, b.w / k, b.h / k, b.x, b.y, b.w, b.h);
      c.globalAlpha = 1;
    }
    stars(c, b, 120, 2027);
  },
  draw(c, a) {
    const { H, p, display, body, time, text: t, photo } = a;
    const size = 372;
    const y = H * 0.36;
    const d = 270;
    const x = 348;
    glow(c, x, y, 520, p.accent2, 0.34);
    const num = { font: display, size, color: p.ink };
    digits(c, yearOf(a)[0], 112, y, num);
    if (photo) {
      group(c, () => {
        c.beginPath();
        circle(c, x, y, d / 2);
        c.clip();
        // Moon centre and radius, measured on the photo
        const r = photo.width * 0.0915;
        c.drawImage(photo, photo.width * 0.5 - r, photo.height * 0.4995 - r, r * 2, r * 2, x - d / 2, y - d / 2, d, d);
      });
    } else fill(c, radial(c, x - 40, y - 40, 10, d * 0.7, [[0, "#ffffff"], [1, p.accent2]]), () => circle(c, x, y, d / 2));
    digits(c, yearOf(a)[2], 602, y, num);
    digits(c, yearOf(a)[3], 842, y, num);

    small(c, `${time.weekday}, ${time.month} ${time.day}`, 500, 38, body, p.accent, "center", 38);
    para(c, headlineOf(a), 500, y + d / 2 + 74, { font: body, size: H < 1100 ? 54 : 66, color: p.ink, width: 840, lines: 2, align: "center", lh: 1.08 });

    const list = units(a);
    const yy = H - (t.milestone ? 274 : 206);
    const col = Math.min(236, 940 / list.length);
    list.forEach(([n, l], i) => {
      const cx = 500 + (i - (list.length - 1) / 2) * col;
      digits(c, n, cx, yy, { font: { ...display, weight: 300 }, size: 112, color: p.ink, max: col - 30 });
      text(c, l, cx, yy + 84, { font: body, size: 34, color: p.accent, align: "center" });
    });
    para(c, [t.message, [namesOf(a), t.milestone].filter(Boolean).join(", ")].filter(Boolean).join("\n"), 500, H, { font: body, size: 36, color: alpha(p.ink, 0.92), width: 820, lines: t.milestone ? 3 : 2, align: "center", anchor: "bottom", lh: 1.2 });
  },
};
