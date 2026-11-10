import { radiusOf } from "./fruits";
import type { FruitRow, RecordedDrop, Recording } from "./recording";

export function dangerColor(level: number): string {
  return `hsl(${Math.round(120 * (1 - Math.min(Math.max(level, 0), 1)))}, 85%, 52%)`;
}

export function pileLevel(rows: readonly FruitRow[], world: Recording["world"]): number {
  let top: number = world.floor;
  for (const [, type, , y] of rows) {
    top = Math.min(top, y - radiusOf(type));
  }
  return Math.min(Math.max((world.floor - top) / (world.floor - world.dangerY), 0), 1);
}

export const ease = (t: number) => t * t * (3 - 2 * t);

export function firstMergeFrame(drop: RecordedDrop): number {
  for (let index = 1; index < drop.frames.length; index += 1) {
    const now = new Set(drop.frames[index].map((row) => row[0]));
    if (drop.frames[index - 1].some((row) => !now.has(row[0]))) {
      return index;
    }
  }
  return Number.POSITIVE_INFINITY;
}

const TWO_PI = Math.PI * 2;

/** Blends the angle the short way round, so a fruit crossing the +/-pi wrap does not spin. */
function lerpAngle(from: number, to: number, blend: number): number {
  const delta = to - from;
  return from + (delta - TWO_PI * Math.round(delta / TWO_PI)) * blend;
}

/** A merge swaps its parents for the new fruit halfway between the two frames, never showing both. */
export function frameAt(drop: RecordedDrop, stepMs: number, time: number): { rows: FruitRow[]; index: number } {
  const last = drop.frames.length - 1;
  const position = Math.min(time / stepMs, last);
  const index = Math.min(Math.floor(position), Math.max(last - 1, 0));
  const blend = position - index;
  const from = drop.frames[index];
  const to = drop.frames[Math.min(index + 1, last)];
  const target = new Map(to.map((row) => [row[0], row]));
  const known = new Set(from.map((row) => row[0]));
  const rows: FruitRow[] = [];
  for (const row of from) {
    const other = target.get(row[0]);
    if (other) {
      rows.push([
        row[0],
        row[1],
        row[2] + (other[2] - row[2]) * blend,
        row[3] + (other[3] - row[3]) * blend,
        lerpAngle(row[4], other[4], blend),
      ]);
    } else if (blend < 0.5) {
      rows.push(row);
    }
  }
  if (blend >= 0.5) {
    for (const row of to) {
      if (!known.has(row[0])) {
        rows.push(row);
      }
    }
  }
  return { rows, index };
}
