import type { Box } from "./core";

/** Splits a box into rows of cells that are as close to square as they can be. */
export function collageCells(n: number, b: Box, gap: number): Box[] {
  const split = (rows: number) => Array.from({ length: rows }, (_, i) => Math.floor((n + i) / rows)); // the fuller rows go last
  const worst = (rows: number) => Math.max(...split(rows).map((k) => Math.abs(Math.log(b.w / k / (b.h / rows)))));
  let rows = 1;
  for (let i = 2; i <= n; i++) if (worst(i) < worst(rows) - 0.01) rows = i;
  const h = (b.h - gap * (rows - 1)) / rows;
  return split(rows).flatMap((k, j) => {
    const w = (b.w - gap * (k - 1)) / k;
    return Array.from({ length: k }, (_, i) => ({ x: b.x + i * (w + gap), y: b.y + j * (h + gap), w, h }));
  });
}
