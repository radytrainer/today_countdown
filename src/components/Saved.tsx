"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, CopyPlus, Download, Heart, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getCategory } from "@/designs/categories";
import { REGISTRY } from "@/designs/registry";
import { type Design, createDesign, designTitle } from "@/lib/design";
import { KINDS } from "@/lib/features";
import { toast, useDraft, useLibrary, usePrefs } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { ExportDialog } from "./ExportDialog";
import { FavoriteButton, kindView, sampleFor } from "./Gallery";
import { useReady } from "./Providers";
import { Empty, Loader } from "./ui";

export function Saved() {
  const ready = useReady();
  const router = useRouter();
  const { items, remove, duplicate } = useLibrary();
  const { design, replace } = useDraft();
  const favorites = usePrefs((s) => s.favorites);
  const [exporting, setExporting] = useState<Design | null>(null);
  if (!ready) return <Loader label="Opening your designs" />;

  const edit = (d: Design) => { replace(d); router.push("/studio"); };
  const onRemove = (d: Design) => {
    const index = items.findIndex((x) => x.id === d.id);
    remove(d.id);
    toast("Design deleted", "ok", { label: "Undo", run: () => useLibrary.setState((s) => ({ items: [...s.items.slice(0, index), d, ...s.items.slice(index)] })) });
  };
  const liked = KINDS.flatMap((kind) => REGISTRY[kind].filter((d) => favorites.includes(d.id)).map((d) => ({ kind, d })));

  return (
    <div className="page py-8 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">Saved</h1>
        {items.length > 0 && <button className="btn-primary" onClick={() => edit(createDesign(design.category))}><Plus className="size-5" />New design</button>}
      </div>
      {items.length ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-5">
          <AnimatePresence mode="popLayout">
            {items.map((d) => (
              <motion.li key={d.id} layout exit={{ opacity: 0, scale: 0.9 }}>
                <button className="block w-full" onClick={() => edit(d)} aria-label={`Edit ${designTitle(d)}`}><DesignCanvas design={d} label="" className="rounded-2xl shadow-card" /></button>
                <p className="mt-2.5 truncate font-bold">{designTitle(d)}</p>
                <p className="truncate text-sm text-muted">{getCategory(d.category).label}, {new Date(d.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                <div className="-ml-2.5 flex">
                  <button className="icon-btn" aria-label="Download or share" onClick={() => setExporting(d)}><Download className="size-5" /></button>
                  <button className="icon-btn" aria-label="Duplicate" onClick={() => { if (duplicate(d.id)) toast("Copy made"); else toast("This device is out of space for designs. Delete one first.", "error"); }}><CopyPlus className="size-5" /></button>
                  <button className="icon-btn" aria-label="Delete" onClick={() => onRemove(d)}><Trash2 className="size-5" /></button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="mt-6"><Empty icon={Bookmark} title="No saved designs yet" text="Press Save in the studio and your countdown is kept here, on this device."><Link href="/studio" className="btn-primary">Open the studio</Link></Empty></div>
      )}
      <h2 className="mt-14 text-3xl font-bold tracking-tight">Favorites</h2>
      {liked.length ? (
        <ul className="mt-5 grid grid-cols-3 items-end gap-3 sm:grid-cols-4 sm:gap-5 lg:grid-cols-6">
          {liked.map(({ kind, d }) => (
            <li key={d.id}>
              <Link href={`/${kind}s`} aria-label={`${d.name}, see all ${kind}s`}><DesignCanvas design={sampleFor(kind, d)} {...kindView[kind]} label="" className={`shadow-card ${kind === "profile" ? "rounded-full" : "rounded-xl"}`} /></Link>
              <div className="flex items-center justify-between"><span className="truncate text-sm font-semibold">{d.name}</span><FavoriteButton id={d.id} name={d.name} /></div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 flex items-center gap-2 text-muted"><Heart className="size-5 shrink-0" aria-hidden />Tap the heart on any theme to keep it close.</p>}
      {exporting && <ExportDialog design={exporting} open onClose={() => setExporting(null)} />}
    </div>
  );
}
