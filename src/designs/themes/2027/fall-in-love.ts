import { type Ctx, alpha, digits, fill, fillBox, lin, para, shadow, stroke, text } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { headlineOf, namesOf, units, yearOf } from "./kit";

function arch(c: Ctx, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  c.moveTo(x, y + h);
  c.lineTo(x, y + r);
  c.arc(x + r, y + r, r, Math.PI, 0);
  c.lineTo(x + w, y + h);
  c.closePath();
}

/** Letterpress invitation resting on a weeping cherry tree. */
export const fallInLove2027: ThemeDef = {
  id: "2027-fall-in-love", collection: "2027", category: "fall-in-love",
  name: "The Invitation",
  description: "An arched card on cherry blossom, inviting one person to one new year.",
  tags: ["blossom", "invitation", "pink", "elegant"],
  scene: { src: "/scenes/kyoto.webp", focus: [0.5, 0.5] },
  words: { headline: "Spend it with me", message: "Dress warmly. Stay past midnight." },
  palette: { bg: "#FFF8F3", bg2: "#C98FA0", ink: "#4A1E2D", accent: "#B23A62", accent2: "#2B1820" },
  fonts: { display: { family: "Great Vibes" }, body: { family: "Bodoni Moda", weight: 600 } },
  portrait: ({ H }) => ({ x: 500, y: H * 0.088, r: Math.min(74, H * 0.05) }),
  background(c, a) {
    fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg2], [1, a.p.accent2]]));
    a.scene();
  },
  draw(c, a) {
    const { H, p, display, body, text: t } = a;
    const x = 118, w = 764, y = 4, h = H - 8;
    shadow(c, 70, alpha(p.accent2, 0.65), 0, 26, () => fill(c, p.bg, () => arch(c, x, y, w, h)));
    stroke(c, alpha(p.accent, 0.65), 2.5, () => arch(c, x + 24, y + 24, w - 48, h - 48));
    stroke(c, alpha(p.accent, 0.35), 1.5, () => arch(c, x + 34, y + 34, w - 68, h - 68));

    const mid = { align: "center" as const };
    const s = Math.min(1, H / 1230);
    text(c, namesOf(a), 500, H * (a.hasPortrait ? 0.183 : 0.17), { ...mid, font: body, size: 38 * s, color: p.ink, max: 430 });
    para(c, headlineOf(a), 500, H * 0.29, { ...mid, font: display, size: 116 * s, color: p.accent, width: 640, lines: 2, lh: 0.95, anchor: "middle" });
    digits(c, yearOf(a), 500, H * 0.475, { font: body, size: 236 * s, color: p.ink, max: 620 });
    text(c, "January the first, at midnight", 500, H * 0.59, { ...mid, font: { ...body, style: "italic" }, size: 36 * s, color: p.ink, max: 600 });
    stroke(c, alpha(p.accent, 0.6), 2, () => { c.moveTo(430, H * 0.625); c.lineTo(570, H * 0.625); });

    const list = units(a);
    const col = 580 / list.length;
    list.forEach(([n, l], i) => {
      const cx = 210 + col * (i + 0.5);
      digits(c, n, cx, H * 0.702, { font: body, size: 100 * s, color: p.accent, max: col - 24 });
      text(c, l, cx, H * 0.702 + 82 * s, { ...mid, font: { ...body, style: "italic" }, size: 30 * s, color: p.ink });
    });
    para(c, [t.message, t.milestone].filter(Boolean).join("\n"), 500, H - 64, { ...mid, font: body, size: 32 * s, color: p.ink, width: 600, lines: 3, anchor: "bottom", lh: 1.35 });
  },
};
