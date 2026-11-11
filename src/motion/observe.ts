export const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}
