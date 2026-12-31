import { type Ctx, alpha, fill, fillBox, lin, mix, radial, rng, shadow, stroke, text } from "@/lib/draw/core";
import { circle, glow, heart, sparkle } from "@/lib/draw/shapes";
import type { Picture, ProfileDef } from "../types";
import { ALL, MOUL, around, sign } from "./kit";

const WORD = "គូស្នេហ៍";
/** Places a cut-out by its left edge, top edge and height. */
const put = (c: Ctx, img: Picture | null, x: number, y: number, h: number) => { if (img) c.drawImage(img, x, y, (img.width / img.height) * h, h); };

/** The dragon is the man, the hang (ហង្ស) is the woman. Cut out of tattoo-style artwork supplied by the owner; the dragon was line art and is coloured to match. */
export const coupleProfile: ProfileDef = {
  id: "profile-couple",
  category: "couple",
  name: "Dragon and Hang",
  description: "A jade and gold dragon for him and a fire-red hang (ហង្ស) for her, meeting under a golden moon.",
  tags: ["khmer", "dragon", "hang", "ហង្ស", "wedding", "phoenix", "tattoo", "gold", "initials"],
  palette: { bg: "#7d0f22", bg2: "#22040c", ink: "#fff4da", accent: "#ffcf5a", accent2: "#e8283f" },
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Cormorant Garamond", weight: 700 } },
  extraFont: { spec: MOUL, sample: WORD },
  // photo = dragon, front = hang
  scene: { src: "/scenes/couple/neak.webp", front: "/scenes/couple/hang.webp", focus: [0.5, 0.5] },
  draw(c, { p, display, body, text: t, a, b, photo, photos, art }) {
    fillBox(c, ALL, radial(c, 500, 380, 40, 680, [[0, mix(p.bg, p.accent2, 0.45)], [0.5, p.bg], [1, p.bg2]]));
    // Out-of-focus lanterns
    const r = rng(33);
    for (let i = 0; i < 46; i++) {
      const x = r() * 1000, y = r() * 800, s = r.range(10, 46), col = i % 3 ? p.accent : p.accent2;
      fill(c, radial(c, x, y, 0, s, [[0, alpha(col, 0.16)], [0.82, alpha(col, 0.24)], [1, alpha(col, 0)]]), () => circle(c, x, y, s));
    }
    // Two photos: one each, his beside the dragon and hers beside the hang
    const pair = photos === 2;
    if (pair) [294, 706].forEach((x, i) => { photo(() => circle(c, x, 300, 200), around(x, 300, 200), { only: i }); stroke(c, p.accent, 11, () => circle(c, x, 300, 202)); });
    const mine = pair || photo(() => circle(c, 500, 344, 300), around(500, 344, 300));
    if (pair) shadow(c, 20, alpha(p.bg2, 0.9), 0, 4, () => fill(c, p.accent2, () => heart(c, 500, 310, 96)));
    else if (mine) stroke(c, p.accent, 12, () => circle(c, 500, 344, 302));
    else {
      // A pale moon wide enough to hold both, so the dark ink lines stay readable
      glow(c, 500, 430, 620, p.accent, 0.55);
      fill(c, radial(c, 500, 330, 40, 420, [[0, "#fffbea"], [0.6, "#ffe9b4"], [1, mix(p.accent, p.accent2, 0.22)]]), () => circle(c, 500, 430, 392));
    }
    shadow(c, 26, alpha(p.bg2, 0.55), 0, 8, () => {
      if (pair) { put(c, art.photo, 26, 446, 350); put(c, art.front, 706, 420, 390); }
      else if (mine) { put(c, art.photo, 0, 430, 370); put(c, art.front, 716, 330, 490); }
      else { put(c, art.photo, 36, 226, 580); put(c, art.front, 556, 136, 690); }
    });
    if (!mine) {
      // The heart between them
      shadow(c, 26, alpha(p.accent2, 0.8), 0, 6, () => fill(c, lin(c, 0, 125, 0, 260, [[0, mix(p.accent2, "#ffffff", 0.25)], [1, mix(p.accent2, "#000000", 0.25)]]), () => heart(c, 520, 172, 104)));
      fill(c, "rgba(255,255,255,.65)", () => c.ellipse(496, 152, 14, 8, -0.7, 0, 7));
    }
    fill(c, p.ink, () => { sparkle(c, 128, 250, 22); sparkle(c, 214, 130, 14); sparkle(c, 742, 84, 16); });
    fillBox(c, { x: 0, y: 600, w: 1000, h: 400 }, lin(c, 0, 660, 0, 850, [[0, alpha(p.bg2, 0)], [0.55, alpha(p.bg2, 0.8)], [1, p.bg2]]));
    // Initials on their own side of the word
    const o = { font: display, size: 104, color: p.ink, align: "center" as const, baseline: "mid" as const, max: 120 };
    shadow(c, 24, p.bg2, 0, 4, () => { text(c, a, 226, 806, o); text(c, b, 774, 806, o); });
    sign(c, WORD, t.caption, { font: MOUL, body, color: p.accent, sub: p.ink, halo: p.bg2, w: 500, h: 140, y: 800 });
  },
};
