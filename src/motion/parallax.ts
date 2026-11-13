import { REDUCED } from "./observe";

const PARALLAX_RATE = 0.18;
const PARALLAX_LIMIT_PX = 900;

export function initParallax(): void {
  const seeds = document.querySelector<HTMLElement>(".seeds");
  if (!seeds || REDUCED) {
    return;
  }
  addEventListener(
    "scroll",
    () => {
      seeds.style.transform = `translateY(${Math.min(scrollY, PARALLAX_LIMIT_PX) * PARALLAX_RATE}px)`;
    },
    { passive: true },
  );
}
