import { fillBox, lin } from "@/lib/draw/core";
import type { ProfileDef } from "../types";
import { ALL, MOUL } from "./kit";
import { backdrop, sunPhoto, words } from "./silhouette";

/* Two more crush avatars, next to the krama. The pictures were supplied by the owner. */

const base = {
  category: "crush",
  fonts: { display: { family: "Fraunces", weight: 700 }, body: { family: "Quicksand", weight: 700 } },
} as const;

const WORD_1 = "លួចចូលចិត្ត";
export const crushRoseProfile: ProfileDef = {
  ...base,
  id: "profile-crush-rose",
  photoStyle: { look: "blend", scene: [0.45, 276, 470], figures: [540, 590] },
  name: "One Rose",
  description: "One rose, held out at dusk, and a hand reaching for it. Your photo becomes the sky behind them.",
  tags: ["khmer", "dusk", "rose", "shy", "flower"],
  palette: { bg: "#c0707c", bg2: "#0e0508", ink: "#fff0e4", accent: "#ffb84a", accent2: "#e0763a" },
  extraFont: { spec: MOUL, sample: WORD_1 },
  scene: { src: "/scenes/crush/rose.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.accent2], [0.75, a.p.bg2]]));
    backdrop(c, a.art.photo, -30, 70, 1080);
    sunPhoto(c, a, 472, 140, 114);
    words(c, a, WORD_1, 620);
  },
};

const WORD_2 = "ស្រលាញ់អូន";
export const crushYesProfile: ProfileDef = {
  ...base,
  id: "profile-crush-yes",
  photoStyle: { look: "blend", scene: [0.46, 268, 470], figures: [540, 590] },
  name: "Say Yes",
  description: "Down on one knee by the water while the sun sets behind the trees. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "proposal", "kneeling", "river"],
  palette: { bg: "#b0502c", bg2: "#080302", ink: "#ffeed8", accent: "#ffb03c", accent2: "#c93a1a" },
  extraFont: { spec: MOUL, sample: WORD_2 },
  scene: { src: "/scenes/crush/yes.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.accent2], [0.75, a.p.bg2]]));
    backdrop(c, a.art.photo, -159, 40, 1560);
    sunPhoto(c, a, 370, 166, 130);
    words(c, a, WORD_2, 680);
  },
};
