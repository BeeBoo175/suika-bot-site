export const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}

export function observeToggle(
  elements: Iterable<Element>,
  onEnter: (el: Element) => void,
  onLeave: (el: Element) => void,
  threshold = 0.2,
): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          onEnter(entry.target);
        } else {
          onLeave(entry.target);
        }
      }
    },
    { threshold },
  );
  for (const element of elements) {
    observer.observe(element);
  }
}
