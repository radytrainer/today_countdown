import type { DesignKind } from "@/designs/registry";

/**
 * Parts of the app that are finished but kept for a later version. Set one to true to bring it back:
 * its page, menu entry, studio tab, downloads and home page links all follow this switch.
 * Saved designs remember their frame and profile picture in the meantime.
 */
export const FEATURES: { frames: boolean; profiles: boolean } = { frames: false, profiles: false };

/** The kinds of design people can see and pick. */
export const KINDS: DesignKind[] = ["theme", ...(FEATURES.frames ? ["frame" as const] : []), ...(FEATURES.profiles ? ["profile" as const] : [])];
