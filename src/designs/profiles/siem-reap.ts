import { type View, cityProfiles } from "./city-views";

/* Four views of the Angkor temples. The pictures were supplied by the owner. */

const VIEWS: View[] = [
  {
    id: "angkor-wat", name: "Angkor Wat at Dusk", khmer: "ប្រាសាទអង្គរវត្ត",
    about: "The towers of Angkor Wat under pink and violet clouds. Your photo blends into the view.",
    tags: ["angkor wat", "sunset", "towers"],
    palette: ["#8fb4c8", "#1c0d08", "#fff1e2", "#ffc061", "#d98a86"], at: [-127, 110, 1216], spot: [500, 150, 108], scene: [1.2, 150, -40], person: [350, 400, 420], fade: 690,
  },
  {
    id: "ta-prohm", name: "Ta Prohm Doorway", khmer: "ប្រាសាទតាព្រហ្ម",
    about: "Mossy carvings and a great tree growing over the temple wall. Your photo blends into the view.",
    tags: ["ta prohm", "tree", "forest", "moss", "jungle"],
    palette: ["#8a9a78", "#120d08", "#f6f7e6", "#cfe07a", "#7a4a32"], at: [-200, 0, 1281], spot: [190, 330, 112], scene: [1, 60, 0], person: [340, 420, 420], fade: 640,
  },
  {
    id: "roots", name: "Roots of Ta Prohm", khmer: "ឫសឈើតាព្រហ្ម",
    about: "Giant roots pouring over the stone gallery in golden light. Your photo blends into the view.",
    tags: ["ta prohm", "tree", "roots", "gold", "jungle"],
    palette: ["#7fa6cc", "#1a0e06", "#fff4e0", "#ffb45a", "#b5662c"], at: [-190, 0, 1322], spot: [740, 190, 104], scene: [1.1, -200, 0], person: [650, 410, 420], fade: 650,
  },
  {
    id: "bayon", name: "Faces of Bayon", khmer: "ប្រាសាទបាយ័ន",
    about: "The smiling stone faces of Bayon below bright clouds. Your photo blends into the view.",
    tags: ["bayon", "faces", "angkor thom", "clouds", "towers"],
    palette: ["#5f93bd", "#0c100d", "#f7f6ee", "#f0a860", "#8c5230"], at: [-207, 0, 1330], spot: [500, 138, 104], scene: [1.15, 200, 0], person: [340, 400, 420], fade: 660,
  },
];

export const SIEM_REAP_PROFILES = cityProfiles({ id: "siem-reap", name: "Siem Reap", khmer: "សៀមរាប", tags: ["angkor", "temple"] }, VIEWS);
