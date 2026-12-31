import { type Box, type Ctx, type FontSpec, alpha, arcText, at, fill, fillBox, group, lin, mix, radial, shadow, stroke, text } from "@/lib/draw/core";
import { circle, glow, petal, rr } from "@/lib/draw/shapes";
import { CREDITS } from "../themes/cambodia/credits";
import { PROVINCES, type Province } from "../themes/cambodia";
import { KOULEN, MOUL, byline, cover, dusk, khmerIn, panorama, stand } from "../themes/cambodia/landmark";
import type { ProfileArgs, ProfileDef } from "../types";

interface Build {
  fonts: ProfileDef["fonts"];
  khmer: FontSpec;
  about(d: Province): string;
  tags: string[];
  /** The user's photo takes the place of ours, so there is nobody left to credit. */
  swaps?: true;
  draw(c: Ctx, a: ProfileArgs, d: Province): void;
}
const ALL: Box = { x: 0, y: 0, w: 1000, h: 1000 };
const around = (x: number, y: number, r: number): Box => ({ x: x - r, y: y - r, w: r * 2, h: r * 2 });
/** What the user typed, or the province. */
const who = (a: ProfileArgs, d: Province) => a.text.caption || a.text.nameA || d.name;
const lift = (c: Ctx, a: ProfileArgs, fn: () => void) => shadow(c, 26, alpha(dusk(a.p), 0.95), 0, 4, fn);
/** The user's photo, or the landmark, in a circle. */
function disc(c: Ctx, a: ProfileArgs, d: Province, x: number, y: number, r: number) {
  if (a.photo(() => circle(c, x, y, r), around(x, y, r), { view: { x: x - r, y: y - r, w: r * 2, h: r * 1.38 }, rest: a.p.bg2 })) return true;
  group(c, () => { c.beginPath(); circle(c, x, y, r); c.clip(); fillBox(c, around(x, y, r), a.p.bg2); cover(c, a.art.photo, around(x, y, r), d.focus); });
  return false;
}
const ring = (c: Ctx, a: ProfileArgs) => { stroke(c, a.p.accent, 20, () => circle(c, 500, 500, 490)); stroke(c, alpha(dusk(a.p), 0.6), 3, () => circle(c, 500, 500, 476)); };

/** The landmark in front of a big sun. A photo takes the place of the sun. */
const sun: Build = {
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 500 } },
  khmer: MOUL, tags: ["sun", "landmark"],
  about: (d) => `${d.place} in front of a huge sun. Add a photo and it becomes the sun.`,
  draw(c, a, d) {
    const { p, art } = a;
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, p.bg], [0.75, p.bg2], [1, p.accent]]));
    glow(c, 500, 400, 620, p.accent, 0.6);
    const mine = a.photo(() => circle(c, 500, 372, 292), around(500, 372, 292), { view: { x: 208, y: 80, w: 584, h: 500 }, rest: a.p.bg2 });
    if (mine) stroke(c, p.ink, 14, () => circle(c, 500, 372, 292));
    else fill(c, lin(c, 0, 60, 0, 740, [[0, mix(p.accent, "#ffffff", 0.5)], [1, p.accent]]), () => circle(c, 500, 400, 336));
    const tall = d.id === "banteay-meanchey";
    shadow(c, 30, alpha(dusk(p), 0.6), 0, 0, () => {
      if (tall) stand(c, art.front, d, mine ? 772 : 500, 1000, 1500, mine ? 780 : 930);
      else if (mine) panorama(c, art.front, d, 560);
      else stand(c, art.front, d, 500, 960, 1500, d.id === "pursat" ? 720 : 640);
    });
    fillBox(c, { x: 0, y: 620, w: 1000, h: 380 }, lin(c, 0, 620, 0, 900, [[0, alpha(dusk(p), 0)], [0.75, alpha(dusk(p), 0.88)], [1, dusk(p)]]));
    lift(c, a, () => {
      khmerIn(c, d.khmer, 500, 804, 600, 132, MOUL, p.accent);
      text(c, who(a, d), 500, 924, { font: a.body, size: 48, color: p.ink, align: "center", max: 440 });
    });
    ring(c, a);
  },
};

/** A struck coin: the photo in the middle, the name running round the rim. */
const coin: Build = {
  fonts: { display: { family: "Fraunces", weight: 900 }, body: { family: "Fraunces", weight: 700 } },
  khmer: MOUL, tags: ["coin", "badge"], swaps: true,
  about: (d) => `A coin with ${d.place} in the middle and the name around the rim.`,
  draw(c, a, d) {
    const { p } = a;
    fillBox(c, ALL, radial(c, 340, 260, 60, 900, [[0, mix(p.accent, "#ffffff", 0.5)], [0.5, p.accent], [1, mix(p.accent, p.bg, 0.5)]]));
    for (let i = 0; i < 90; i++) at(c, 500, 500, i * 4, () => fillBox(c, { x: -3, y: -496, w: 6, h: 26 }, alpha(p.bg, 0.55)));
    stroke(c, p.bg, 5, () => circle(c, 500, 500, 460));
    disc(c, a, d, 500, 500, 350);
    stroke(c, p.bg, 12, () => circle(c, 500, 500, 354));
    arcText(c, d.name.toUpperCase(), 500, 500, 404, -90, { font: a.display, size: 72, color: p.bg, ls: 0.07, maxDeg: 170 });
    arcText(c, (a.text.caption || a.text.nameA || `Cambodia ${a.year}`).toUpperCase(), 500, 500, 404, 90, { font: a.body, size: 58, color: p.bg, ls: 0.07, inside: true, maxDeg: 130 });
    fill(c, p.bg, () => { circle(c, 94, 500, 11); circle(c, 906, 500, 11); });
    shadow(c, 24, alpha(dusk(p), 0.7), 0, 8, () => fill(c, p.bg, () => rr(c, 190, 640, 620, 140, 70)));
    stroke(c, p.accent, 5, () => rr(c, 202, 652, 596, 116, 58));
    khmerIn(c, d.khmer, 500, 710, 510, 88, MOUL, p.accent);
  },
};

/** Scenery above, a bold name on calm water below. */
const shore: Build = {
  fonts: { display: { family: "Space Grotesk", weight: 700 }, body: { family: "Space Grotesk", weight: 700 } },
  khmer: KOULEN, tags: ["bold", "waves", "lettering"],
  about: (d) => `${d.place} above the waterline, the province in big Khmer letters below it.`,
  draw(c, a, d) {
    const { p, art } = a;
    fillBox(c, ALL, p.bg2);
    cover(c, art.photo, { x: 0, y: 0, w: 1000, h: 680 }, [d.focus[0], 0.5]);
    const line = (y: number, s: number) => () => { c.moveTo(0, 1000); c.lineTo(0, y); for (let x = 0; x <= 1000; x += 20) c.lineTo(x, y + Math.sin(x / 74 + s) * 20); c.lineTo(1000, 1000); c.closePath(); };
    fill(c, alpha(p.ink, 0.75), line(566, 0.6));
    fill(c, p.accent, line(586, 1.6));
    fill(c, p.bg, line(612, 2.8));
    if (a.photo(() => circle(c, 500, 330, 236), around(500, 330, 236))) stroke(c, p.ink, 16, () => circle(c, 500, 330, 240));
    khmerIn(c, d.khmer, 500, 752, 740, 188, KOULEN, p.ink);
    text(c, who(a, d), 500, 920, { font: a.display, size: 58, color: p.accent, align: "center", max: 440 });
    ring(c, a);
  },
};

/** A rumduol-like flower: petals all round the picture. */
const bloom: Build = {
  fonts: { display: { family: "Quicksand", weight: 700 }, body: { family: "Quicksand", weight: 700 } },
  khmer: MOUL, tags: ["flower", "petals", "soft"], swaps: true,
  about: (d) => `${d.place} at the heart of an open flower.`,
  draw(c, a, d) {
    const { p } = a;
    fillBox(c, ALL, radial(c, 500, 500, 200, 520, [[0, p.bg2], [1, p.bg]]));
    ([[16, 11.25, 492, 188, mix(p.accent, p.bg2, 0.35)], [16, 0, 474, 160, p.accent], [16, 11.25, 420, 120, p.ink]] as const).forEach(([n, turn, len, w, col]) => {
      for (let i = 0; i < n; i++) at(c, 500, 500, turn + (i * 360) / n, () => { fill(c, col, () => petal(c, len, w)); stroke(c, alpha(p.bg, 0.4), 3, () => petal(c, len, w)); });
    });
    shadow(c, 34, alpha(dusk(p), 0.8), 0, 8, () => fill(c, p.ink, () => circle(c, 500, 500, 336)));
    disc(c, a, d, 500, 500, 320);
    group(c, () => { c.beginPath(); circle(c, 500, 500, 320); c.clip(); fillBox(c, { x: 180, y: 560, w: 640, h: 262 }, lin(c, 0, 560, 0, 720, [[0, alpha(dusk(p), 0)], [1, alpha(dusk(p), 0.9)]])); });
    lift(c, a, () => {
      khmerIn(c, d.khmer, 500, 678, 440, 92, MOUL, p.accent);
      text(c, who(a, d), 500, 772, { font: a.display, size: 44, color: p.ink, align: "center", max: 320 });
    });
  },
};

/** Full-bleed photo, cut on the slant by a coloured band. */
const sash: Build = {
  fonts: { display: { family: "Anton" }, body: { family: "Space Grotesk", weight: 700 } },
  khmer: KOULEN, tags: ["photo", "sash", "sporty"], swaps: true,
  about: (d) => `${d.place} edge to edge, wearing the province name as a sash.`,
  draw(c, a, d) {
    const { p, art } = a;
    fillBox(c, ALL, p.bg2);
    if (!a.photo(() => c.rect(0, 0, 1000, 1000), ALL, { view: { x: 70, y: 20, w: 860, h: 580 }, rest: a.p.bg2 })) cover(c, art.photo, ALL, d.focus);
    fillBox(c, ALL, lin(c, 0, 420, 0, 1000, [[0, alpha(dusk(p), 0)], [1, alpha(dusk(p), 0.85)]]));
    at(c, 500, 690, -9, () => {
      shadow(c, 34, alpha(dusk(p), 0.7), 0, 10, () => fillBox(c, { x: -640, y: -104, w: 1280, h: 208 }, p.accent));
      fillBox(c, { x: -640, y: -88, w: 1280, h: 6 }, p.bg);
      fillBox(c, { x: -640, y: 82, w: 1280, h: 6 }, p.bg);
      khmerIn(c, d.khmer, 0, 0, 760, 146, KOULEN, p.bg);
    });
    lift(c, a, () => text(c, who(a, d), 516, 902, { font: a.display, size: 70, color: p.ink, align: "center", max: 500 }));
    ring(c, a);
  },
};

const BUILDS = { sun, coin, shore, bloom, sash };
export const PROFILE_OF: Record<string, keyof typeof BUILDS> = {
  "phnom-penh": "sun", "siem-reap": "coin", battambang: "sun", "preah-sihanouk": "shore", kampot: "sash",
  kep: "coin", "koh-kong": "bloom", takeo: "sun", kandal: "sash", "kampong-speu": "bloom",
  "kampong-chhnang": "shore", "kampong-thom": "coin", pursat: "sun", "kampong-cham": "sash", "tboung-khmum": "shore",
  "prey-veng": "sash", "svay-rieng": "shore", kratie: "coin", "stung-treng": "bloom", ratanakiri: "coin",
  mondulkiri: "bloom", "preah-vihear": "sash", "oddar-meanchey": "shore", "banteay-meanchey": "sun", pailin: "coin",
};

/** One avatar per province. */
export const CAMBODIA_PROFILES: ProfileDef[] = PROVINCES.map((d) => {
  const b = BUILDS[PROFILE_OF[d.id]];
  const [bg, bg2, ink, accent, accent2] = d.palette;
  return {
    id: `profile-cambodia-${d.id}`, collection: "cambodia", category: "family",
    name: d.name, place: d.place, description: b.about(d), credit: CREDITS[d.id],
    tags: ["cambodia", "province", d.khmer, ...b.tags, ...d.tags.split(" ")],
    palette: { bg, bg2, ink, accent, accent2 }, fonts: b.fonts,
    extraFont: { spec: b.khmer, sample: d.khmer },
    scene: { src: `/scenes/cambodia/${d.id}.webp`, focus: d.focus, front: d.cut && `/scenes/cambodia/${d.id}-front.webp` },
    photoStyle: PROFILE_OF[d.id] === "shore" ? { look: "blend", scene: [1.4, -200, 0], at: [500, 370, 440] } : undefined, sign: { word: d.khmer, under: d.name },
    draw(c, a) {
      let own = false;
      b.draw(c, { ...a, photo: (path, box, spot) => (own = a.photo(path, box, spot)) }, d);
      // Outside the circle: kept in the square file, gone once an app crops it round
      if (!(own && b.swaps)) byline(c, d, a.p, 992, 988);
    },
  };
});
