import { KHMER_YEAR } from "@/lib/khmer";
import { type Ctx, type FontSpec, alpha, digits, fill, fillBox, group, para, shadow, stroke, text } from "@/lib/draw/core";
import { circle, rr } from "@/lib/draw/shapes";
import type { ThemeArgs, ThemeDef } from "../../types";
import { headlineOf, namesOf, shade, units, yearOf } from "../2027/kit";

export interface Place { name: string; khmer: string; place: string; focus: [number, number] }
export interface Layout {
  fonts: ThemeDef["fonts"];
  khmer: FontSpec;
  portrait: NonNullable<ThemeDef["portrait"]>;
  /** Sits on a plain field and places the photo itself. */
  flat?: boolean;
  /** Replaces the plain photo. Skipped when the user picks another background. */
  backdrop?(c: Ctx, a: ThemeArgs, d: Place): void;
  draw(c: Ctx, a: ThemeArgs, d: Place): void;
  /** Stands in for this layout on wide screens, where the whole photo goes beside the words. Must use the same fonts. */
  side?(): Layout;
}
type Align = "left" | "center" | "right";

const MOUL: FontSpec = { family: "Moul" };
const KOULEN: FontSpec = { family: "Koulen" };
const BATTAMBANG: FontSpec = { family: "Battambang", weight: 700 };
const GROTESK: FontSpec = { family: "Space Grotesk", weight: 500 };

const edge = (align: Align) => (align === "left" ? 0 : align === "right" ? 1000 : 500);
/** Names and "day 100 of us" share the last line. */
const footOf = (a: ThemeArgs, join = " & ") => [namesOf(a, join), a.text.milestone].filter(Boolean).join("  ·  ");
const soft = (c: Ctx, a: ThemeArgs, fn: () => void) => shadow(c, 26, alpha(a.p.bg, 0.75), 0, 3, fn);

/** Message with the names under it, sitting on `y`. Returns the y of its top. */
function closing(c: Ctx, a: ThemeArgs, align: Align, y: number, width = 900, color = a.p.ink) {
  const foot = footOf(a);
  if (foot) { text(c, foot, edge(align), y - 6, { font: a.body, size: 36, color: a.p.accent, align, max: width }); y -= 54; }
  return y - para(c, a.text.message, edge(align), y, { font: a.body, size: 36, color, width, lines: 3, align, anchor: "bottom", lh: 1.28 });
}
/** Evenly spaced units, centred on 500. `y` is the bottom of the labels. */
function clockRow(c: Ctx, a: ThemeArgs, y: number, size: number, width: number, font = a.display) {
  const list = units(a);
  const col = width / list.length;
  list.forEach(([n, l], i) => {
    const x = 500 - width / 2 + col * (i + 0.5);
    digits(c, n, x, y - 44 - size * 0.42, { font, size, color: a.p.ink, max: col - 24 });
    text(c, l, x, y, { font: a.body, size: 32, color: a.p.accent, align: "center" });
  });
}

/** Province in ceremonial lettering over the landmark, everything on the centre line like a temple. */
const temple: Layout = {
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Cormorant Garamond", weight: 700 } },
  khmer: MOUL,
  portrait: ({ H }) => (H < 1150 ? null : { x: 500, y: 464, r: 104 }),
  draw(c, a, d) {
    const { H, p, display, body } = a;
    shade(c, a, "top", 0.42, p.bg, 0.86);
    shade(c, a, "bottom", 0.6, p.bg, 0.96);
    soft(c, a, () => text(c, d.khmer, 500, 194, { font: MOUL, size: 176, color: p.ink, align: "center", max: 980 }));
    soft(c, a, () => text(c, `${d.place}, ${d.name}`, 500, 316, { font: body, size: 46, color: p.accent, align: "center", max: 860 }));
    const top = closing(c, a, "center", H, 820);
    clockRow(c, a, top - 34, 128, 720);
    const y = top - 34 - 190;
    const h = para(c, headlineOf(a), 500, y, { font: body, size: 58, color: p.ink, width: 860, lines: 2, align: "center", anchor: "bottom", lh: 1.05 });
    // Long wording leaves less room under the name
    const size = Math.min(300, H * 0.2, Math.max(80, (y - h - 340) / 0.84));
    digits(c, yearOf(a), 500, y - h - size * 0.44, { font: display, size, color: p.ink, max: 900 });
  },
};

/** Travel poster: the English name climbs the left edge, the clock is stacked beside it. */
const spine: Layout = {
  fonts: { display: { family: "Anton" }, body: GROTESK },
  khmer: KOULEN,
  portrait: () => ({ x: 872, y: 330, r: 120 }),
  draw(c, a, d) {
    const { H, p, display, body } = a;
    shade(c, a, "top", 0.3, p.bg, 0.6);
    shade(c, a, "bottom", 0.62, p.bg, 0.92);
    soft(c, a, () => text(c, d.name.toUpperCase(), 196, H, { font: display, size: 250, color: p.ink, rotate: -90, max: H - 10 }));
    text(c, d.khmer, 1000, 144, { font: KOULEN, size: 168, color: p.ink, align: "right", max: 750 });
    const x = 262;
    const w = 738;
    const foot = footOf(a);
    let y = H;
    if (foot) { text(c, foot, x, y - 6, { font: body, size: 34, color: p.accent, max: w }); y -= 52; }
    y -= para(c, a.text.message, x, y, { font: body, size: 34, color: p.ink, width: w, lines: 3, anchor: "bottom", lh: 1.28 }) + 34;
    const list = units(a);
    const col = w / list.length;
    list.forEach(([n, l], i) => {
      text(c, l, x + i * col, y, { font: body, size: 30, color: p.accent });
      digits(c, n, x + i * col, y - 104, { font: display, size: 150, color: p.ink, align: "left", max: col - 26 });
    });
    y -= 206;
    y -= para(c, headlineOf(a), x, y, { font: display, size: 74, color: p.ink, width: w, lines: 2, anchor: "bottom", lh: 1.14 }) + 14;
    text(c, `${d.place}, ${yearOf(a)}`, x, y, { font: body, size: 38, color: p.accent, max: w });
  },
};

/** The year in Khmer numerals, huge, with a fine double rule like a royal notice. */
const numerals: Layout = {
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Cormorant Garamond", weight: 700 } },
  khmer: MOUL,
  portrait: ({ H }) => (H < 1150 ? null : { x: 500, y: H * 0.36 + 54, r: 110 }),
  draw(c, a, d) {
    const { H, p, display, body, bleed: b } = a;
    shade(c, a, "top", 0.48, p.bg, 0.84);
    shade(c, a, "bottom", 0.66, p.bg, 0.97);
    const m = Math.min(22, -b.x * 0.5, -b.y * 0.5);
    if (m > 8) {
      stroke(c, alpha(p.accent, 0.9), 3, () => rr(c, -m, -m, 1000 + m * 2, H + m * 2, 6));
      stroke(c, alpha(p.accent, 0.55), 1.5, () => rr(c, -m + 11, -m + 11, 978 + m * 2, H - 22 + m * 2, 3));
    }
    soft(c, a, () => text(c, KHMER_YEAR(a.time.year), 500, 366, { font: MOUL, size: 176, color: p.accent, align: "center", max: 760 }));
    soft(c, a, () => text(c, d.khmer, 500, 142, { font: MOUL, size: 134, color: p.ink, align: "center", max: 880 }));
    const foot = footOf(a);
    let y = H - 34;
    if (foot) { text(c, foot, 500, y, { font: body, size: 38, color: p.accent, align: "center", max: 820 }); y -= 54; }
    y -= para(c, a.text.message, 500, y, { font: body, size: 38, color: p.ink, width: 780, lines: 3, align: "center", anchor: "bottom", lh: 1.2 }) + 30;
    clockRow(c, a, y, 142, 740);
    y -= 212;
    y -= para(c, headlineOf(a), 500, y, { font: { ...body, style: "italic" }, size: 76, color: p.ink, width: 840, lines: 2, align: "center", anchor: "bottom", lh: 1.02 }) + 22;
    if (y > 420) text(c, `${d.place}, ${d.name}`, 500, y, { font: body, size: 42, color: p.accent, align: "center", max: 820 });
  },
};

/** Boarding pass in frosted glass: home to the province, departing at midnight. */
const pass: Layout = {
  fonts: { display: { family: "Quicksand", weight: 700 }, body: { family: "Quicksand", weight: 700 } },
  khmer: BATTAMBANG,
  portrait: () => ({ x: 868, y: 176, r: 124 }),
  draw(c, a, d) {
    const { H, p, display, body } = a;
    shade(c, a, "top", 0.42, p.bg, 0.76);
    const w = a.hasPortrait ? 710 : 1000;
    soft(c, a, () => {
      digits(c, yearOf(a), 0, 74, { font: display, size: 190, color: p.ink, align: "left" });
      text(c, d.khmer, 0, 296, { font: BATTAMBANG, size: 152, color: p.ink, max: w });
    });
    shade(c, a, "bottom", 0.68, p.bg, 0.6);
    const y = H - 520;
    const h = 520;
    const cut = y + 224;
    const ticket = () => {
      rr(c, -16, y, 1032, h, 44);
    };
    a.frost(ticket, alpha(p.bg, 0.58));
    stroke(c, alpha(p.ink, 0.35), 2.5, ticket);
    text(c, "From", 40, y + 58, { font: body, size: 28, color: p.accent });
    text(c, yearOf(a), 40, y + 122, { font: display, size: 62, color: p.ink });
    text(c, "To", 960, y + 58, { font: body, size: 28, color: p.accent, align: "right" });
    text(c, d.name, 960, y + 122, { font: display, size: 62, color: p.ink, align: "right", max: 480 });
    group(c, () => { c.setLineDash([3, 14]); c.lineCap = "round"; stroke(c, p.accent, 5, () => { c.moveTo(226, y + 101); c.lineTo(424, y + 101); }); });
    fill(c, p.accent, () => circle(c, 440, y + 101, 9));
    text(c, `${d.place}, gate opens at midnight`, 40, y + 184, { font: body, size: 32, color: p.ink, max: 920 });
    group(c, () => { c.setLineDash([12, 12]); stroke(c, alpha(p.ink, 0.45), 2.5, () => { c.moveTo(10, cut); c.lineTo(990, cut); }); });
    const list = units(a);
    const col = 920 / list.length;
    list.forEach(([n, l], i) => {
      digits(c, n, 40 + col * i, cut + 82, { font: display, size: 128, color: p.ink, align: "left", max: col - 24 });
      text(c, l, 44 + col * i, cut + 166, { font: body, size: 30, color: p.accent });
    });
    const foot = footOf(a);
    para(c, [a.text.message, foot].filter(Boolean).join("\n"), 40, H - 28, { font: body, size: 32, color: p.ink, width: 920, lines: foot ? 3 : 2, anchor: "bottom", lh: 1.24 });
    shadow(c, 34, alpha(p.bg, 1), 0, 2, () => para(c, headlineOf(a), 0, y - 26, { font: display, size: 60, color: p.ink, width: 960, lines: H < 1100 ? 1 : 2, anchor: "bottom", lh: 1.08 }));
  },
};

/** Magazine cover: the province is the masthead, the landmark the cover star. */
const cover: Layout = {
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 500 } },
  khmer: BATTAMBANG,
  portrait: ({ H }) => ({ x: 872, y: H - 420, r: 124 }),
  draw(c, a, d) {
    const { H, p, display, body, time } = a;
    shade(c, a, "top", 0.4, p.bg, 0.74);
    shade(c, a, "bottom", 0.56, p.bg, 0.94);
    text(c, time.dateLong, 0, 28, { font: body, size: 32, color: p.ink });
    text(c, yearOf(a), 1000, 28, { font: body, size: 32, color: p.ink, align: "right" });
    let used = 0;
    soft(c, a, () => { used = text(c, d.name, 500, 62 + Math.min(230, 1750 / d.name.length) * 0.78, { font: display, size: 250, color: p.ink, align: "center", max: 1010 }); });
    text(c, d.khmer, 0, 62 + used * 0.78 + 150, { font: BATTAMBANG, size: 142, color: p.ink, max: 640 });
    text(c, d.place, 1000, 62 + used * 0.78 + 142, { font: body, size: 38, color: p.ink, align: "right", max: 330 });
    let y = closing(c, a, "left", H, a.hasPortrait ? 860 : 900) - 34;
    const list = units(a);
    const str = list.map(([n]) => n).join(":");
    text(c, `${list.map(([, l]) => l).join(" / ")} ${a.time.newYear.arrived ? "left today" : `to ${yearOf(a, 1)}`}`, 0, y, { font: body, size: 32, color: p.accent });
    digits(c, str, 0, y - 100, { font: display, size: 178, color: p.ink, align: "left", max: a.hasPortrait ? 700 : 960, sep: 0.4 });
    y -= 206;
    para(c, headlineOf(a), 0, y, { font: { ...display, style: "italic" }, size: 76, color: p.ink, width: a.hasPortrait ? 700 : 820, lines: 2, anchor: "bottom", lh: 1.05 });
  },
};

/** Quiet horizon: thin oversized year across the sky and one line of time. */
const horizon: Layout = {
  fonts: { display: { family: "Jost", weight: 200 }, body: { family: "Jost", weight: 500 } },
  khmer: MOUL,
  portrait: ({ H }) => (H < 1150 ? null : { x: 876, y: 630, r: 114 }),
  draw(c, a, d) {
    const { H, p, display, body } = a;
    shade(c, a, "top", 0.5, p.bg, 0.66);
    shade(c, a, "bottom", 0.5, p.bg, 0.92);
    soft(c, a, () => digits(c, yearOf(a), 500, 160, { font: display, size: 470, color: p.ink, max: 1030 }));
    soft(c, a, () => text(c, d.khmer, 0, 480, { font: MOUL, size: 112, color: p.ink, max: 680 }));
    soft(c, a, () => text(c, d.place, 1000, 468, { font: body, size: 40, color: p.ink, align: "right", max: 290 }));
    let y = H;
    const foot = footOf(a);
    text(c, d.name, 0, y - 4, { font: body, size: 36, color: p.accent });
    text(c, foot, 1000, y - 4, { font: body, size: 36, color: p.accent, align: "right", max: 640 });
    y -= 62;
    fillBox(c, { x: 0, y, w: 1000, h: 2.5 }, alpha(p.ink, 0.5));
    fillBox(c, { x: 0, y: y - 1.5, w: 1000 * a.time.progress, h: 6 }, p.accent);
    y -= 28;
    para(c, a.text.message, 1000, y, { font: body, size: 32, color: p.ink, width: 330, lines: 5, align: "right", anchor: "bottom", lh: 1.25 });
    const list = units(a);
    const col = 620 / list.length;
    list.forEach(([n, l], i) => {
      text(c, l, i * col, y - 4, { font: body, size: 30, color: p.accent });
      digits(c, n, i * col - 4, y - 104, { font: { ...display, weight: 300 }, size: 150, color: p.ink, align: "left", max: col - 24 });
    });
    para(c, headlineOf(a), 0, y - 206, { font: { ...display, weight: 300 }, size: 78, color: p.ink, width: 900, lines: 2, anchor: "bottom", lh: 1.08 });
  },
};

export const LAYOUTS = { temple, spine, numerals, pass, cover, horizon };
