import { fillBox, lin } from "@/lib/draw/core";
import type { ProfileDef } from "../types";
import { ALL, MOUL } from "./kit";
import { backdrop, sunPhoto, words } from "./silhouette";

/* Three more friend avatars, next to the tuk-tuk. The pictures were supplied by the owner. */

const base = {
  category: "friend",
  fonts: { display: { family: "Bungee" }, body: { family: "Space Grotesk", weight: 700 } },
} as const;

const WORD_1 = "មិត្តភាព";
export const friendHandsUpProfile: ProfileDef = {
  ...base,
  id: "profile-friend-hands-up",
  photoStyle: { look: "blend", scene: [0.46, 268, 470], figures: [540, 590, 150] },
  name: "Hands Up",
  description: "Five friends on a hill with their arms in the air. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "hill", "cheer", "group"],
  palette: { bg: "#d9a58a", bg2: "#140504", ink: "#fff0de", accent: "#ffb45e", accent2: "#c4521f" },
  extraFont: { spec: MOUL, sample: WORD_1 },
  scene: { src: "/scenes/friend/hands-up.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.accent2], [0.75, a.p.bg2]]));
    // With photos the friends move down to make room in the sky
    backdrop(c, a.art.photo, -140, a.photos ? 50 : 0, 1280);
    sunPhoto(c, a, 500, 172, 138);
    words(c, a, WORD_1, 620);
  },
};

const WORD_2 = "មិត្តល្អ";
export const friendGoldenHourProfile: ProfileDef = {
  ...base,
  id: "profile-friend-golden-hour",
  photoStyle: { look: "blend", scene: [0.48, 260, 462], figures: [600, 630] },
  name: "Golden Hour Crew",
  description: "Six friends watch the sun go down, phones out. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "beach", "phones", "group"],
  palette: { bg: "#5a2417", bg2: "#050302", ink: "#fff1d2", accent: "#ffc02e", accent2: "#b3401a" },
  extraFont: { spec: MOUL, sample: WORD_2 },
  scene: { src: "/scenes/friend/golden-hour.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.accent2], [0.75, a.p.bg2]]));
    backdrop(c, a.art.photo, -434, -170, 1855);
    sunPhoto(c, a, 612, 178, 138);
    words(c, a, WORD_2, 640);
  },
};

const WORD_3 = "សប្បាយជាមួយគ្នា";
export const friendSeaProfile: ProfileDef = {
  ...base,
  id: "profile-friend-sea",
  photoStyle: { look: "blend", scene: [0.48, 260, 462], figures: [575, 610, 130] },
  name: "Run for the Sea",
  description: "Shoes off, straight into the waves at sunset. Your photo becomes the sky behind them.",
  tags: ["khmer", "sunset", "sea", "jump", "fun"],
  palette: { bg: "#8a5a3c", bg2: "#0d0603", ink: "#fff0d6", accent: "#ffbd4a", accent2: "#cf6a1c" },
  extraFont: { spec: MOUL, sample: WORD_3 },
  scene: { src: "/scenes/friend/sea.webp", focus: [0.5, 0.5] },
  draw(c, a) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, a.p.bg], [0.7, a.p.accent2], [0.75, a.p.bg2]]));
    backdrop(c, a.art.photo, -140, 80, 1224);
    sunPhoto(c, a, 602, 186, 132);
    words(c, a, WORD_3, 640);
  },
};
