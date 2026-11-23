export const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}

export function observeOnce(
  elements: Iterable<Element>,
  onEnter: (el: Element) => void,
  threshold = 0.2,
  rootMargin = "0px",
): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          onEnter(entry.target);
        }
      }
    },
    { threshold, rootMargin },
  );
  for (const element of elements) {
    observer.observe(element);
  }
}
