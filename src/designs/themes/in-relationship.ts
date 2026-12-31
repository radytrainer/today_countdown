import { alpha, digits, fill, fillBox, group, lin, measure, mix, para, readable, rng, text } from "@/lib/draw/core";
import { circle, speckle } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

/** A magazine issue about the two of you, renamed after whatever day it is. */
export const inRelationshipTheme: ThemeDef = {
  id: "theme-in-relationship",
  category: "in-relationship",
  name: "Cover Story",
  description: "Your day as a glossy magazine cover. Made for a photo of the two of you.",
  tags: ["editorial", "magazine", "photo", "lifestyle"],
  palette: { bg: "#EFE3D8", bg2: "#D9785B", ink: "#1E1A1D", accent: "#7A1F2B", accent2: "#F6B79C" },
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 500 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, lin(c, b.x, b.y, b.x + b.w, b.y + b.h, [[0, p.bg], [1, mix(p.bg, p.accent2, 0.5)]]));
    speckle(c, b, 1200, 6, p.ink, 0.1, 2);
  },
  draw(c, { H, bleed: b, p, display, body, time, text: t, hasPhoto }) {
    const mast = 168;
    const size = Math.min(300, (300 * 990) / measure(c, time.weekday, display, 300, -0.02));

    if (!hasPhoto) {
      // Two figures leaning together, cut from flat colour
      const foot = b.y + b.h + 20;
      const head = Math.max(H * 0.36, 415);
      const person = (x: number, w: number, top: number, col: string, lean: number, face: string) => group(c, () => {
        c.translate(x, foot);
        c.transform(1, 0, lean, 1, 0, 0);
        const h = foot - top;
        fill(c, col, () => { c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h + w * 0.72); c.arc(0, -h + w * 0.72, w / 2, Math.PI, 0); c.lineTo(w / 2, 0); });
        fill(c, face, () => circle(c, 0, -h, w * 0.27));
      });
      fill(c, lin(c, 0, H * 0.2, 0, H, [[0, p.accent2], [1, alpha(p.accent2, 0)]]), () => circle(c, 560, Math.max(H * 0.52, 600), 320));
      person(650, 350, head, p.bg2, 0.05, mix(p.bg2, p.ink, 0.62));
      person(424, 320, head + 66, p.accent, -0.07, mix(p.accent2, p.bg2, 0.35));
    }

    text(c, time.weekday, 500, 78 + mast * 0.94, { font: display, size, color: p.accent, align: "center", ls: -0.02 });
    text(c, time.dateLong, 14, 44, { font: body, size: 32, color: p.ink });
    text(c, `No. ${time.dayOfYear}`, 986, 44, { font: body, size: 32, color: p.ink, align: "right" });

    para(c, t.headline, 14, 290, { font: display, size: 74, color: p.ink, width: 330, lines: 5, lh: 1.05 });
    const names = [t.nameA, t.nameB].filter(Boolean).join(" & ");
    para(c, names, 986, 280, { font: { ...display, style: "italic" }, size: 58, color: p.ink, width: 280, lines: 3, align: "right", lh: 1.08 });
    para(c, t.milestone, 986, 460, { font: body, size: 32, color: p.ink, width: 220, lines: 3, align: "right" });

    // Lower third: countdown strip and barcode
    const y = H - 236;
    fillBox(c, { x: b.x, y, w: b.w, h: b.y + b.h - y }, p.ink);
    const on = readable(p.ink);
    digits(c, `${time.hh}:${time.mm}:${time.ss}`, 10, y + 78, { font: display, size: 140, color: on, align: "left", max: 690, sep: 0.38 });
    para(c, t.message, 14, y + 186, { font: body, size: 34, color: on, width: 690, lines: 2, anchor: "middle", lh: 1.18 });
    fillBox(c, { x: 760, y: y + 28, w: 226, h: 180 }, "#ffffff");
    const r = rng(time.dayOfYear);
    for (let x = 778; x < 966;) { const w = r.pick([3, 3, 5, 8]); fillBox(c, { x, y: y + 44, w: Math.min(w, 968 - x), h: 108 }, "#111111"); x += w + r.pick([3, 4, 7]); }
    text(c, "hours min sec left", 873, y + 190, { font: body, size: 23, color: "#111111", align: "center" });
  },
};
