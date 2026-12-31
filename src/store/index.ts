import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CategoryId } from "@/designs/types";
import { type Design, createDesign, newId, normalizeDesign } from "@/lib/design";

/* Each store owns one local-storage key. Hydration is manual (see Providers) so server and client markup match. */
const storage = createJSONStorage(() => localStorage);
/** For the draft and preferences: when storage is full or blocked, keep working in memory. */
const lenient = createJSONStorage(() => ({
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => { try { localStorage.setItem(k, v); } catch { /* still usable for this visit */ } },
  removeItem: (k) => localStorage.removeItem(k),
}));

interface Prefs {
  mode: "light" | "dark" | "system";
  hour12: boolean;
  favorites: string[];
  /** Design ids, most recent first. */
  recent: string[];
  set: (p: Partial<Pick<Prefs, "mode" | "hour12">>) => void;
  toggleFavorite: (id: string) => void;
  touch: (...ids: string[]) => void;
}
export const usePrefs = create<Prefs>()(persist((set) => ({
  mode: "system",
  hour12: true,
  favorites: [],
  recent: [],
  set: (p) => set(p),
  toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [id, ...s.favorites] })),
  touch: (...ids) => set((s) => ({ recent: [...new Set([...ids, ...s.recent])].filter((id) => id !== "none").slice(0, 12) })),
}), { name: "today:prefs", storage: lenient, skipHydration: true }));

interface Draft {
  design: Design;
  update: (patch: Partial<Design> | ((d: Design) => Partial<Design>)) => void;
  replace: (d: Design) => void;
  setCategory: (c: CategoryId) => void;
}
export const useDraft = create<Draft>()(persist((set) => ({
  // First visit: the capital. After that, whatever was picked last
  design: { ...createDesign("single"), themeId: "cambodia-phnom-penh" },
  update: (patch) => set((s) => ({ design: { ...s.design, ...(typeof patch === "function" ? patch(s.design) : patch) } })),
  replace: (design) => set({ design }),
  /** Picking a status brings its matching trio along; the user's words and photos stay. */
  setCategory: (category) => set((s) => {
    const { themeId, frameId, profileId, colors } = createDesign(category);
    return { design: { ...s.design, category, themeId, view: "", frameId, profileId, colors } };
  }),
}), {
  name: "today:draft",
  storage: lenient,
  version: 1,
  // Drafts from before the 2027 edition move to it, unless the user had already made them their own
  migrate: (saved) => {
    const old = normalizeDesign((saved as { design?: unknown } | undefined)?.design);
    const touched = !old || old.photos.length || old.fontId || old.milestone.date || Object.keys(old.text).length || Object.values(old.colors).some((c) => Object.keys(c).length);
    return (touched ? saved : { design: createDesign(old.category) }) as Draft;
  },
  skipHydration: true,
  partialize: (s) => ({ design: s.design }),
  merge: (saved, current) => ({ ...current, design: normalizeDesign((saved as { design?: unknown } | undefined)?.design) ?? current.design }),
}));

interface Library {
  items: Design[];
  /** False when the browser is out of space; nothing changes in that case. */
  save: (d: Design) => boolean;
  remove: (id: string) => void;
  duplicate: (id: string) => boolean;
}
export const useLibrary = create<Library>()(persist((set, get) => {
  const attempt = (items: Design[]) => {
    const before = get().items;
    try {
      set({ items });
      return true;
    } catch {
      set({ items: before });
      return false;
    }
  };
  return {
    items: [],
    save: (d) => attempt([{ ...d, updatedAt: Date.now() }, ...get().items.filter((x) => x.id !== d.id)]),
    remove: (id) => { attempt(get().items.filter((x) => x.id !== id)); },
    duplicate: (id) => {
      const d = get().items.find((x) => x.id === id);
      return d ? attempt([{ ...d, id: newId(), updatedAt: Date.now() }, ...get().items]) : false;
    },
  };
}, {
  name: "today:library",
  storage,
  skipHydration: true,
  partialize: (s) => ({ items: s.items }),
  merge: (saved, current) => {
    const items = (saved as { items?: unknown } | undefined)?.items;
    return { ...current, items: Array.isArray(items) ? items.map(normalizeDesign).filter((d): d is Design => !!d) : [] };
  },
}));

export interface Toast { id: number; text: string; tone: "ok" | "error"; action?: { label: string; run: () => void } }
export const useToasts = create<{ list: Toast[]; dismiss: (id: number) => void }>((set) => ({
  list: [],
  dismiss: (id) => set((s) => ({ list: s.list.filter((t) => t.id !== id) })),
}));
let toastId = 0;
export function toast(text: string, tone: Toast["tone"] = "ok", action?: Toast["action"]) {
  const id = ++toastId;
  useToasts.setState((s) => ({ list: [...s.list.slice(-2), { id, text, tone, action }] }));
  setTimeout(() => useToasts.getState().dismiss(id), action ? 7000 : 4000);
}
