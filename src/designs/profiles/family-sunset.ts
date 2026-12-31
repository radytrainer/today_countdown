import { fillBox, lin } from "@/lib/draw/core";
import type { ProfileDef } from "../types";
import { ALL, MOUL } from "./kit";
import { backdrop, sunPhoto, words } from "./silhouette";

/* Three more family avatars, next to the house on stilts. The pictures were supplied by the owner. */

const base = {
  category: "family",
  fonts: { display: { family: "Fraunces", weight: 900 }, body: { family: "Fraunces", weight: 700 } },
} as const;

const WORD_1 = "គ្រួសារខ្ញុំ";
export const familyWalkProfile: ProfileDef = {
  ...base,
  id: "profile-family-walk",
  photoStyle: { look: "blend", scene: [0.45, 276, 470], figures: [540, 590] },
  name: "All Holding Hands",
  description: "Five of you, hand in hand on a hill in front of the sun. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "holding hands", "children", "illustrated"],
  palette: { bg: "#f07f3f", bg2: "#1a1d38", ink: "#ffedbb", accent: "#ffb84f", accent2: "#e25a40" },
  extraFont: { spec: MOUL, sample: WORD_1 },
  scene: { src: "/scenes/family/walk.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.bg], [0.72, a.p.bg2]]));
    backdrop(c, a.art.photo, -141, -45, 1280 * 0.96);
    // Exactly over the sun of the picture
    sunPhoto(c, a, 508, 245, 122);
    words(c, a, WORD_1, 690);
  },
};

const WORD_2 = "កក់ក្ដៅ";
export const familyRoofProfile: ProfileDef = {
  ...base,
  id: "profile-family-roof",
  photoStyle: { look: "blend", scene: [0.46, 268, 470], figures: [540, 590] },
  name: "Under One Roof",
  description: "Two parents make a roof with their arms, and the children stand safe below it. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "sea", "children", "home"],
  palette: { bg: "#b98a16", bg2: "#070402", ink: "#fff2cf", accent: "#ffc13d", accent2: "#d4541a" },
  extraFont: { spec: MOUL, sample: WORD_2 },
  scene: { src: "/scenes/family/roof.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.accent2], [0.75, a.p.bg2]]));
    // With photos the family steps aside to leave them some sky
    backdrop(c, a.art.photo, a.photos ? 0 : -48, 0, 960 * 1.092);
    sunPhoto(c, a, 226, 250, 118);
    words(c, a, WORD_2, 640);
  },
};

const WORD_3 = "ស្រលាញ់គ្រួសារ";
export const familyLettersProfile: ProfileDef = {
  ...base,
  id: "profile-family-letters",
  photoStyle: { look: "blend", scene: [0.53, 236, 458], figures: [540, 590] },
  name: "Spell It Out",
  description: "Everyone on the beach holds up a letter until it says FAMILY. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "beach", "letters", "fun"],
  palette: { bg: "#e0a04a", bg2: "#0b0603", ink: "#fff3d8", accent: "#ffc45c", accent2: "#d9601f" },
  extraFont: { spec: MOUL, sample: WORD_3 },
  scene: { src: "/scenes/family/letters.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.accent2], [0.75, a.p.bg2]]));
    backdrop(c, a.art.photo, -26, 80, 540 * 1.905);
    sunPhoto(c, a, 500, 200, 162);
    words(c, a, WORD_3, 570);
  },
};
