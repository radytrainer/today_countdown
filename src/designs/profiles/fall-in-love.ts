import { type Box, type Ctx, type Pt, alpha, fill, fillBox, lin, mix, shadow, stroke } from "@/lib/draw/core";
import { glow, heart } from "@/lib/draw/shapes";
import type { ProfileArgs, ProfileDef } from "../types";
import { ALL, MOUL } from "./kit";
import { backdrop, words } from "./silhouette";

/* Three sunset silhouettes. The pictures were supplied by the owner. */

/** The user's photos in a glowing heart in the sky. Nothing is drawn without photos. */
function skyHeart(c: Ctx, { p, photo, photos }: ProfileArgs, x: number, y: number, s: number) {
  if (!photos) return;
  const path = () => heart(c, x, y, s), box: Box = { x: x - s / 2, y: y - s / 2, w: s, h: s };
  glow(c, x, y, s * 0.95, p.accent, 0.6);
  // Faces sit above the point of the heart
  photo(path, box, { view: { ...box, y: box.y + s * 0.06, h: s * 0.66 }, rest: p.accent2 });
  shadow(c, 22, alpha(p.accent2, 0.9), 0, 4, () => stroke(c, p.ink, 9, path));
}

const base = {
  category: "fall-in-love",
  fonts: { display: { family: "Great Vibes" }, body: { family: "Quicksand", weight: 700 } },
} as const;

/** Outline of the heart she holds up, in picture units, stopping at her fingers. */
const HELD: Pt[] = [[157, 78], [165, 73.5], [174, 72], [183, 73], [190, 77], [194.5, 83], [196.5, 92], [195.5, 101], [191, 111], [184, 119.5], [175, 127], [163, 135], [150, 141], [146, 142], [139, 138], [131, 132], [124, 126.5], [115, 118], [109, 110], [105, 101], [103.7, 92], [105, 84], [110, 76], [117, 71.5], [127, 69.5], [136, 71], [144, 75.5]];
const WORD_1 = "លង់ស្នេហ៍";
export const fallInLoveProfile: ProfileDef = {
  ...base,
  id: "profile-fall-in-love",
  photoStyle: { zoom: [2.2, 300, 220] },
  name: "Heart on a Bicycle",
  description: "Riding home at sunset with a big red heart held up high. Your photos fill the heart.",
  tags: ["khmer", "sunset", "bicycle", "couple", "heart"],
  palette: { bg: "#ffb43a", bg2: "#0a0503", ink: "#fff4dc", accent: "#ffc94f", accent2: "#e3203f" },
  extraFont: { spec: MOUL, sample: WORD_1 },
  scene: { src: "/scenes/in-love/bicycle.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    const { p, art, photo, photos } = a;
    // With photos the heart grows from her hand, so everything moves over a little
    const k = 2.35, x0 = photos ? -78 : -127, y0 = -24, grow = photos ? 1.3 : 1;
    fillBox(c, ALL, lin(c, 0, 0, 0, 760, [[0, p.bg], [0.9, p.bg], [0.92, p.bg2]]));
    backdrop(c, art.photo, x0, y0, 509 * k);
    const at = ([x, y]: Pt): Pt => [x0 + (132 + (x - 132) * grow) * k, y0 + (133 + (y - 133) * grow) * k];
    const pts = HELD.map(at), notch = at([151, 83]);
    const path = () => {
      c.moveTo(...notch);
      pts.forEach((q, i) => { const n = pts[i + 1] ?? notch; c.quadraticCurveTo(q[0], q[1], i === pts.length - 1 ? n[0] : (q[0] + n[0]) / 2, i === pts.length - 1 ? n[1] : (q[1] + n[1]) / 2); });
      c.closePath();
    };
    const [l, t] = at([103, 69]), [r, b] = at([197, 142]);
    const box = { x: l, y: t, w: r - l, h: b - t };
    shadow(c, 40, alpha(p.accent2, 0.75), 0, 0, () => fill(c, lin(c, l, t, r, b, [[0, mix(p.accent2, "#ffffff", 0.22)], [0.5, p.accent2], [1, mix(p.accent2, "#000000", 0.4)]]), path));
    // Covers the dark rim of the original
    if (!photos) stroke(c, p.accent2, 6, path);
    if (photo(path, box, { view: { ...box, h: box.h * 0.84 }, rest: p.accent2 })) stroke(c, p.ink, 7, path);
    words(c, a, WORD_1, 640);
  },
};

const WORD_2 = "ស្រលាញ់គ្នា";
export const handInHandProfile: ProfileDef = {
  ...base,
  id: "profile-fall-in-love-hands",
  photoStyle: { look: "blend", scene: [0.5, 252, 466], figures: [540, 590] },
  name: "Hand in Hand",
  description: "Two people, one parked bicycle and the whole evening sky. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "holding hands", "couple", "bicycle"],
  palette: { bg: "#e8861f", bg2: "#080403", ink: "#fff4dc", accent: "#ffbe45", accent2: "#c2331f" },
  extraFont: { spec: MOUL, sample: WORD_2 },
  scene: { src: "/scenes/in-love/hands.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 760, [[0, a.p.bg], [0.9, a.p.bg], [0.92, a.p.bg2]]));
    backdrop(c, a.art.photo, -74, 0, 594 * 1.85);
    skyHeart(c, a, 664, 188, 290);
    words(c, a, WORD_2, 620);
  },
};

const WORD_3 = "ស្នេហា";
export const closeToYouProfile: ProfileDef = {
  ...base,
  id: "profile-fall-in-love-close",
  photoStyle: { look: "blend", scene: [0.48, 252, 450], figures: [540, 590] },
  name: "Close to You",
  description: "Foreheads together in the blue minutes after sunset. Your photo becomes the sky behind them.",
  tags: ["khmer", "dusk", "hug", "couple", "blue"],
  palette: { bg: "#8fb3bb", bg2: "#070a10", ink: "#fff1e2", accent: "#ffb27a", accent2: "#b8433f" },
  extraFont: { spec: MOUL, sample: WORD_3 },
  scene: { src: "/scenes/in-love/close.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [1, a.p.bg2]]));
    backdrop(c, a.art.photo, -110, 70, 600 * 1.85, true);
    skyHeart(c, a, 240, 330, 296);
    words(c, a, WORD_3, 690);
  },
};
