import { alpha, at, digits, fill, fillBox, lin, mix, para, shadow, text } from "@/lib/draw/core";
import { type Ctx } from "@/lib/draw/core";
import { circle, cloud, heart, poly, rr, scallop } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

const paper = (c: Ctx, fn: () => void) => shadow(c, 20, "rgba(70,30,10,.32)", 0, 7, fn);

/** Cut-paper home. The three lit windows are the hours, minutes and seconds. */
export const familyTheme: ThemeDef = {
  id: "theme-family",
  category: "family",
  name: "Lights On",
  description: "A cut-paper house where the time left today glows in the windows.",
  tags: ["warm", "home", "paper cut", "cozy"],
  palette: { bg: "#FFD79A", bg2: "#F2784B", ink: "#4B2315", accent: "#FFF3D6", accent2: "#3E7C59" },
  fonts: { display: { family: "Fraunces", weight: 700 }, body: { family: "Nunito", weight: 700 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, lin(c, 0, b.y, 0, b.y + b.h * 0.8, [[0, p.bg], [1, mix(p.bg, p.bg2, 0.45)]]));
    // Paper sun in nested layers
    [0.42, 0.33, 0.24].forEach((k, i) => paper(c, () => fill(c, mix(p.bg, p.accent, 0.25 + i * 0.35), () => scallop(c, b.x + b.w * 0.8, b.y + b.h * 0.22, b.w * k, 22, 0.035))));
  },
  draw(c, { H, bleed: b, p, display, body, time, text: t }) {
    paper(c, () => fill(c, p.accent, () => cloud(c, 90, H * 0.35, 220)));
    paper(c, () => fill(c, p.accent, () => cloud(c, 930, H * 0.41, 170)));
    const hill = (y: number, amp: number, color: string, phase: number) => paper(c, () => fill(c, color, () => {
      c.moveTo(b.x - 30, b.y + b.h + 40);
      for (let i = 0; i <= 40; i++) c.lineTo(b.x - 30 + ((b.w + 60) * i) / 40, y + Math.sin((i / 40) * Math.PI * 2.2 + phase) * amp);
      c.lineTo(b.x + b.w + 30, b.y + b.h + 40);
    }));
    hill(H * 0.6, 40, mix(p.accent2, p.bg, 0.5), 0.5);
    hill(H * 0.68, 30, mix(p.accent2, p.bg, 0.22), 2.6);

    // House
    const top = H * 0.5;
    const floor = H * 0.81;
    paper(c, () => fill(c, mix(p.bg2, p.ink, 0.45), () => c.rect(690, top - 178, 76, 150)));
    [[728, 0, 30], [752, -52, 40], [722, -108, 52]].forEach(([x, y, s], i) => { c.globalAlpha = 0.95 - i * 0.18; fill(c, p.accent, () => heart(c, x, top - 206 + y, s)); });
    c.globalAlpha = 1;
    paper(c, () => fill(c, p.bg2, () => c.rect(130, top, 740, floor - top)));
    for (let y = top + 34; y < floor; y += 34) fillBox(c, { x: 130, y, w: 740, h: 2 }, alpha(p.ink, 0.1));
    paper(c, () => fill(c, mix(p.ink, p.bg2, 0.22), () => poly(c, [[70, top + 14], [250, top - 150], [750, top - 150], [930, top + 14]])));
    paper(c, () => fill(c, p.accent, () => circle(c, 500, top - 70, 50)));
    fill(c, p.bg2, () => heart(c, 500, top - 68, 54));

    const wh = Math.min(206, (floor - top) * 0.62);
    ([[time.hh, "hours"], [time.mm, "minutes"], [time.ss, "seconds"]] as const).forEach(([n, l], i) => {
      const x = 162 + i * 232;
      const y = top + 42;
      c.save();
      paper(c, () => fill(c, p.accent, () => rr(c, x, y, 212, wh, 12)));
      fill(c, lin(c, 0, y, 0, y + wh, [[0, "#FFE58A"], [1, "#FFC24B"]]), () => rr(c, x + 12, y + 12, 188, wh - 24, 6));
      fillBox(c, { x: x + 103, y: y + 12, w: 6, h: wh - 24 }, alpha(p.accent, 0.65));
      digits(c, n, x + 106, y + wh / 2, { font: display, size: 150, color: p.ink, max: 176 });
      paper(c, () => fill(c, mix(p.ink, p.bg2, 0.22), () => c.rect(x - 8, y + wh, 228, 14)));
      text(c, l, x + 106, y + wh + 46, { font: body, size: 30, color: p.accent, align: "center" });
      c.restore();
    });

    // Paper trees and the front hill
    [[74, 0.8], [950, 1]].forEach(([x, k]) => {
      paper(c, () => fill(c, mix(p.ink, p.bg2, 0.2), () => c.rect(x - 9, floor - 110 * k, 18, 130)));
      [0, 1, 2].forEach((i) => paper(c, () => fill(c, mix(p.accent2, p.accent, i * 0.14), () => at(c, x, floor - (90 + i * 62) * k, 0, () => poly(c, [[-(92 - i * 18) * k, 0], [0, -120 * k], [(92 - i * 18) * k, 0]])))));
    });
    hill(floor + 6, 13, p.accent2, 4);

    text(c, `${time.weekday}, ${time.month} ${time.day}`, 40, 48, { font: body, size: 38, color: p.ink });
    para(c, t.headline, 40, 70, { font: display, size: 96, color: p.ink, width: 780, lines: 2, lh: 1.04 });
    const yb = floor + 34;
    const lines = [t.nameA, t.nameB, t.milestone].filter(Boolean).join(" · ");
    para(c, t.message, 500, yb + (H - yb) * (lines ? 0.36 : 0.5), { font: body, size: 38, color: p.accent, width: 840, lines: 2, align: "center", anchor: "middle", lh: 1.2 });
    text(c, lines, 500, H - 14, { font: display, size: 40, color: p.accent, align: "center", max: 900 });
  },
};
