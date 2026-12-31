import { fillBox, lin } from "@/lib/draw/core";
import type { ProfileDef } from "../types";
import { ALL, MOUL } from "./kit";
import { backdrop, sunPhoto, words } from "./silhouette";

/* Avatars made from several views of one city, next to its avatar in cambodia.ts. */

export interface View {
  id: string;
  name: string;
  khmer: string;
  about: string;
  tags: string[];
  palette: [string, string, string, string, string];
  /** Left edge, top edge and width of the picture. */
  at: [number, number, number];
  /** Centre and radius of the user's photos, clear of the landmark. */
  spot: [number, number, number];
  /** With photos: scale and shift of the picture, and the large photo beside the landmark. */
  scene: [number, number, number];
  person: [number, number, number];
  /** Where the picture starts to darken for the words. */
  fade: number;
  /** Room for a long Khmer name. */
  wide?: number;
}

interface City {
  /** Used in the design ids and as the picture folder. */
  id: string;
  name: string;
  khmer: string;
  tags: string[];
}

export const cityProfiles = (city: City, views: View[]): ProfileDef[] => views.map((v) => {
  const [bg, bg2, ink, accent, accent2] = v.palette;
  return {
    id: `profile-${city.id}-${v.id}`, collection: "cambodia", category: "family",
    name: v.name, place: city.name, description: v.about,
    tags: ["cambodia", city.name.toLowerCase(), city.khmer, v.khmer, ...city.tags, ...v.tags],
    palette: { bg, bg2, ink, accent, accent2 },
    fonts: { display: { family: "Fraunces", weight: 700 }, body: { family: "Space Grotesk", weight: 700 } },
    extraFont: { spec: MOUL, sample: v.khmer },
    scene: { src: `/scenes/${city.id}/${v.id}.webp`, focus: [0.5, 0.5] },
    photoStyle: { look: "blend", scene: v.scene, at: v.person }, sign: { word: v.khmer, under: city.name },
    draw(c, a) {
      fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, bg], [0.7, accent2], [0.75, a.p.bg2]]));
      backdrop(c, a.art.photo, ...v.at);
      sunPhoto(c, a, ...v.spot);
      words(c, { ...a, text: { ...a.text, caption: a.text.caption || a.text.nameA || city.name } }, v.khmer, v.fade, v.wide);
    },
  };
});
