"use client";
import { Crown, Flower, Gem, HeartCrack, HeartHandshake, House, type LucideIcon, MessageCircleHeart, Moon, PartyPopper, Plane, X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { CATEGORIES } from "@/designs/categories";
import type { CategoryId } from "@/designs/types";

export const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  single: Crown, couple: HeartHandshake, "broken-heart": HeartCrack, "long-distance": Plane, crush: MessageCircleHeart,
  "fall-in-love": Flower, "love-alone": Moon, family: House, friend: PartyPopper, "in-relationship": Gem,
};

export function CategoryChips({ value, onChange, all, className = "" }: { value: CategoryId | null; onChange: (c: CategoryId | null) => void; all?: boolean; className?: string }) {
  return (
    <div className={`rail ${className}`} role="group" aria-label="Relationship or life status">
      {all && <button className="chip snap-start" aria-pressed={!value} onClick={() => onChange(null)}>All</button>}
      {CATEGORIES.map((c) => {
        const Icon = CATEGORY_ICONS[c.id];
        return <button key={c.id} className="chip snap-start" aria-pressed={value === c.id} onClick={() => onChange(c.id)}><Icon className="size-[18px]" aria-hidden />{c.label}</button>;
      })}
    </div>
  );
}

/** Native modal dialog: focus trap, Escape and inert background come for free. */
export function Modal({ open, onClose, title, children, wide, full, phoneFull }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; full?: boolean; phoneFull?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d || !open) return;
    if (!d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; d.close(); };
  }, [open]);
  if (!open) return null;
  const size = full
    ? "m-0 h-dvh max-h-none w-screen max-w-none"
    : `mx-auto mt-auto mb-0 w-full ${phoneFull ? "max-sm:h-dvh max-sm:max-h-none max-sm:max-w-none sm:max-h-[92dvh]" : "max-h-[92dvh] rounded-t-3xl"} sm:my-auto sm:rounded-3xl ${wide ? "max-w-4xl" : "max-w-xl"}`;
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }} className={`overflow-y-auto overscroll-contain bg-surface text-ink ${size}`}>
      <div className={full ? "flex min-h-full flex-col" : ""}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-surface/92 py-2.5 pr-2.5 pl-5 backdrop-blur">
          <h2 className="truncate text-lg font-bold">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X className="size-5" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Loader({ label }: { label: string }) {
  return (
    <div className="grid min-h-[50dvh] place-items-center" role="status">
      <div className="flex flex-col items-center gap-4 text-muted">
        <svg viewBox="0 0 40 40" className="day-ring size-14 -rotate-90" fill="none" strokeWidth="5" aria-hidden><circle cx="20" cy="20" r="16" stroke="var(--sunken)" /><circle cx="20" cy="20" r="16" stroke="var(--accent)" pathLength={100} strokeLinecap="round" /></svg>
        {label}
      </div>
    </div>
  );
}

export function Empty({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-sunken px-6 py-14 text-center">
      <Icon className="mb-4 size-9 text-accent" aria-hidden />
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-1.5 mb-6 max-w-sm text-muted">{text}</p>
      {children}
    </div>
  );
}
