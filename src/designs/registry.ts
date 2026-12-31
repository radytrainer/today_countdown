/**
 * Design registry. To add a design: write a module next to the others, then add it to its list here.
 * Galleries, filters, search, the studio and the exporter all read from these arrays.
 */
import type { FrameDef, ProfileDef, ThemeDef } from "./types";
import { single2027 } from "./themes/2027/single";
import { couple2027 } from "./themes/2027/couple";
import { brokenHeart2027 } from "./themes/2027/broken-heart";
import { longDistance2027 } from "./themes/2027/long-distance";
import { crush2027 } from "./themes/2027/crush";
import { fallInLove2027 } from "./themes/2027/fall-in-love";
import { loveAlone2027 } from "./themes/2027/love-alone";
import { family2027 } from "./themes/2027/family";
import { friend2027 } from "./themes/2027/friend";
import { inRelationship2027 } from "./themes/2027/in-relationship";
import { CAMBODIA } from "./themes/cambodia";
import { CAMBODIA_FRAMES } from "./frames/cambodia";
import { CAMBODIA_PROFILES } from "./profiles/cambodia";
import { TECH_PROFILES } from "./profiles/tech";
import { PHNOM_PENH_PROFILES } from "./profiles/phnom-penh";
import { SIEM_REAP_PROFILES } from "./profiles/siem-reap";
import { singleTheme } from "./themes/single";
import { coupleTheme } from "./themes/couple";
import { brokenHeartTheme } from "./themes/broken-heart";
import { longDistanceTheme } from "./themes/long-distance";
import { crushTheme } from "./themes/crush";
import { crushRoseProfile, crushYesProfile } from "./profiles/crush-sunset";
import { fallInLoveTheme } from "./themes/fall-in-love";
import { loveAloneTheme } from "./themes/love-alone";
import { familyTheme } from "./themes/family";
import { friendTheme } from "./themes/friend";
import { inRelationshipTheme } from "./themes/in-relationship";
import { provinceMapTheme } from "./themes/province-map";
import { singleFrame } from "./frames/single";
import { coupleFrame } from "./frames/couple";
import { brokenHeartFrame } from "./frames/broken-heart";
import { longDistanceFrame } from "./frames/long-distance";
import { crushFrame } from "./frames/crush";
import { fallInLoveFrame } from "./frames/fall-in-love";
import { loveAloneFrame } from "./frames/love-alone";
import { familyFrame } from "./frames/family";
import { friendFrame } from "./frames/friend";
import { inRelationshipFrame } from "./frames/in-relationship";
import { singleProfile } from "./profiles/single";
import { coupleProfile } from "./profiles/couple";
import { brokenHeartProfile } from "./profiles/broken-heart";
import { longDistanceProfile } from "./profiles/long-distance";
import { crushProfile } from "./profiles/crush";
import { closeToYouProfile, fallInLoveProfile, handInHandProfile } from "./profiles/fall-in-love";
import { loveAloneProfile } from "./profiles/love-alone";
import { familyProfile } from "./profiles/family";
import { familyLettersProfile, familyRoofProfile, familyWalkProfile } from "./profiles/family-sunset";
import { friendProfile } from "./profiles/friend";
import { friendGoldenHourProfile, friendHandsUpProfile, friendSeaProfile } from "./profiles/friend-sunset";
import { inRelationshipProfile } from "./profiles/in-relationship";

/** The Cambodian provinces come first, then the 2027 photo collection, the classics and the map of two provinces. */
export const THEMES: ThemeDef[] = [
  ...CAMBODIA,
  single2027,
  couple2027,
  brokenHeart2027,
  longDistance2027,
  crush2027,
  fallInLove2027,
  loveAlone2027,
  family2027,
  friend2027,
  inRelationship2027,
  singleTheme,
  coupleTheme,
  brokenHeartTheme,
  longDistanceTheme,
  crushTheme,
  fallInLoveTheme,
  loveAloneTheme,
  familyTheme,
  friendTheme,
  inRelationshipTheme,
  provinceMapTheme,
];

export const FRAMES: FrameDef[] = [
  singleFrame,
  coupleFrame,
  brokenHeartFrame,
  longDistanceFrame,
  crushFrame,
  fallInLoveFrame,
  loveAloneFrame,
  familyFrame,
  friendFrame,
  inRelationshipFrame,
  ...CAMBODIA_FRAMES,
];

export const PROFILES: ProfileDef[] = [
  singleProfile,
  coupleProfile,
  brokenHeartProfile,
  longDistanceProfile,
  crushProfile,
  crushRoseProfile,
  crushYesProfile,
  fallInLoveProfile,
  handInHandProfile,
  closeToYouProfile,
  loveAloneProfile,
  familyProfile,
  familyWalkProfile,
  familyRoofProfile,
  familyLettersProfile,
  friendProfile,
  friendHandsUpProfile,
  friendGoldenHourProfile,
  friendSeaProfile,
  inRelationshipProfile,
  ...TECH_PROFILES,
  ...PHNOM_PENH_PROFILES,
  ...SIEM_REAP_PROFILES,
  ...CAMBODIA_PROFILES,
];

export type DesignKind = "theme" | "frame" | "profile";
export type AnyDef = ThemeDef | FrameDef | ProfileDef;
export const REGISTRY: Record<DesignKind, AnyDef[]> = { theme: THEMES, frame: FRAMES, profile: PROFILES };

export const getTheme = (id: string) => THEMES.find((d) => d.id === id) ?? single2027;
/** The theme of a design with the background the user chose for it. */
export const themeOf = (d: { themeId: string; view: string }): ThemeDef => {
  const theme = getTheme(d.themeId);
  return theme.views?.find((v) => v.id === d.view)?.theme ?? theme;
};
/** Null means "no frame". */
export const getFrame = (id: string) => FRAMES.find((d) => d.id === id) ?? null;
export const getProfile = (id: string) => PROFILES.find((d) => d.id === id) ?? PROFILES[0];
