import { type ProvinceId, SHAPES } from "./cambodia-map";
import type { Photo } from "./design";

/** Two people in two provinces, for the map theme. */
export interface Link {
  /** Where the first and the second person live. Never the same province. */
  places: [ProvinceId, ProvinceId];
  /** Who the first photo shows. The second photo is the other one, so either can be added first. */
  first: 0 | 1;
}
export type Side = 0 | 1;
export const DEFAULT_LINK: Link = { places: ["siem-reap", "phnom-penh"], first: 0 };
export const isProvince = (v: unknown): v is ProvinceId => typeof v === "string" && Object.hasOwn(SHAPES, v);

export function normalizeLink(v: unknown): Link {
  const { places, first } = (typeof v === "object" && v !== null ? v : {}) as { places?: unknown; first?: unknown };
  const [a, b] = Array.isArray(places) ? places : [];
  return { places: isProvince(a) && isProvince(b) && a !== b ? [a, b] : [...DEFAULT_LINK.places], first: first === 1 ? 1 : 0 };
}

/** Which photo belongs to a person. */
export const photoIndex = (link: Link, side: Side) => (side === link.first ? 0 : 1);

/** Moves one person. Choosing where the other one lives swaps them. */
export function movePlace(link: Link, side: Side, id: ProvinceId): Link {
  const other = link.places[1 - side] === id ? link.places[side] : link.places[1 - side];
  return { ...link, places: side ? [other, id] : [id, other] };
}

/** Adds, replaces or, with null, removes the photo of one person. The other one keeps theirs. */
export function putPhoto(link: Link, photos: Photo[], side: Side, photo: Photo | null): { link: Link; photos: Photo[] } {
  const at = photoIndex(link, side), other = (1 - side) as Side;
  if (!photo) return { link: at === 0 && photos.length > 1 ? { ...link, first: other } : link, photos: photos.filter((_, i) => i !== at) };
  if (!photos.length) return { link: { ...link, first: side }, photos: [photo] };
  const next = [...photos];
  next[at] = photo;
  return { link, photos: next };
}

/** Between the two provincial towns, as the crow flies. */
export function distanceKm([a, b]: Link["places"]): number {
  const [la, oa] = SHAPES[a].town, [lb, ob] = SHAPES[b].town, r = Math.PI / 180;
  const h = Math.sin(((lb - la) * r) / 2) ** 2 + Math.cos(la * r) * Math.cos(lb * r) * Math.sin(((ob - oa) * r) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}
