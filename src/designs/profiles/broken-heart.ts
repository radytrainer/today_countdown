import { type Box, type Pt, alpha, fillBox, group, lin, shadow, stroke } from "@/lib/draw/core";
import { collageCells } from "@/lib/draw/collage";
import { poly } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, MOUL, inside, sign } from "./kit";

const WORD = "ខូចចិត្ត";
/** The picture is 540 x 360 units; this puts its heart in the middle of the circle. */
const K = 2.5, X = -205, Y = -36;
const place = (pts: Pt[]) => pts.map(([x, y]): Pt => [X + x * K, Y + y * K]);
/** The three large torn pieces, traced from the picture and stopping where the fingers cover them. Each box is where a face fits. */
const PIECES: { outline: Pt[]; box: Box }[] = [
  { outline: place([[204, 130], [215, 121], [228, 113], [242, 108], [250, 108], [260, 111], [268, 116], [273, 121], [274, 128], [275, 133], [272, 137], [271, 143], [272, 155], [274, 165], [268, 169], [266, 174], [266, 188], [261, 192], [258, 202], [252, 206], [250, 213], [243, 216], [236, 219], [220, 200], [210, 187], [203, 176], [199, 164], [198, 152], [200, 141]]), box: { x: 288, y: 232, w: 196, h: 282 } },
  { outline: place([[288, 137], [291, 129], [298, 121], [305, 115], [312, 112], [330, 109], [345, 114], [356, 122], [362, 131], [365, 141], [366, 152], [364, 165], [359, 179], [348, 199], [341, 197], [336, 194], [338, 187], [334, 183], [328, 179], [323, 177], [316, 178], [312, 172], [306, 165], [300, 163], [293, 165], [288, 163], [282, 165], [279, 154], [277, 146], [281, 140]]), box: { x: 486, y: 234, w: 226, h: 200 } },
  { outline: place([[285, 171], [304, 169], [310, 176], [319, 183], [327, 181], [333, 185], [336, 190], [335, 198], [337, 203], [342, 206], [325, 226], [303, 252], [296, 258], [291, 258], [289, 245], [283, 234], [278, 219], [272, 208], [276, 200], [281, 190], [284, 180]]), box: { x: 474, y: 388, w: 178, h: 190 } },
];
/** Photos per piece, by how many there are, so the tear never runs through a face. */
const SHARE = [[], [1], [1, 1], [1, 1, 1], [2, 1, 1], [2, 2, 1], [2, 2, 2]];

/** Two hands holding a torn heart against the sunset. The picture was supplied by the owner. */
export const brokenHeartProfile: ProfileDef = {
  id: "profile-broken-heart",
  photoStyle: { zoom: [2, 490, 395] },
  category: "broken-heart",
  name: "Torn at Sunset",
  description: "Two hands hold a torn heart up to the last light, and the sun comes through the crack. Each photo you add gets its own piece.",
  tags: ["khmer", "sunset", "hands", "torn heart", "photo"],
  palette: { bg: "#ff9a3c", bg2: "#1c0a08", ink: "#fff1d6", accent: "#ffc65a", accent2: "#6a2410" },
  fonts: { display: { family: "Fraunces", weight: 700 }, body: { family: "Fraunces", weight: 700 } },
  extraFont: { spec: MOUL, sample: WORD },
  scene: { src: "/scenes/broken-heart/sunset.webp", focus: [0.52, 0.5] },
  draw(c, { p, body, text: t, photo, photos, art }) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, p.bg], [1, p.bg2]]));
    if (art.photo) c.drawImage(art.photo, X, Y, 540 * K, 360 * K);
    let next = 0;
    PIECES.forEach(({ outline, box }, i) => {
      const n = SHARE[photos]?.[i];
      if (!n) return;
      const path = () => poly(c, outline);
      const cells = collageCells(n, box, 5);
      inside(c, path, () => {
        if (n > 1) fillBox(c, box, "#fff3cf");
        cells.forEach((cell) => photo(() => c.rect(cell.x, cell.y, cell.w, cell.h), cell, { only: next++ }));
        // Evening light: warm at the top, falling into shadow
        fillBox(c, box, lin(c, 0, box.y, 0, box.y + box.h, [[0, alpha(p.bg, 0.12)], [0.65, alpha(p.accent2, 0.1)], [1, alpha(p.bg2, 0.6)]]));
      });
      // The sun catches the torn edge
      group(c, () => { c.lineJoin = "round"; shadow(c, 16, p.accent, 0, 0, () => stroke(c, alpha("#fff3cf", 0.9), 3.5, path)); });
    });
    fillBox(c, { x: 0, y: 580, w: 1000, h: 420 }, lin(c, 0, 600, 0, 860, [[0, alpha(p.bg2, 0)], [0.6, alpha(p.bg2, 0.82)], [1, p.bg2]]));
    sign(c, WORD, t.caption, { font: MOUL, body, color: p.accent, sub: p.ink, halo: p.bg2, y: 800, h: 136, w: 560 });
  },
};
