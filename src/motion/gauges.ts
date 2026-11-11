import { REDUCED, observeToggle } from "./observe";

const ROLL_DEGREES_PER_PERCENT = 9;

export function initGauges(): void {
  for (const gauge of document.querySelectorAll<HTMLElement>(".gauge")) {
    const fill = gauge.querySelector<HTMLElement>(".track i");
    const cap = gauge.querySelector<HTMLElement>(".cap");
    if (!fill || !cap) {
      continue;
    }
    const target = Number(fill.dataset.width);
    if (REDUCED) {
      fill.style.width = `${target}%`;
      continue;
    }
    observeToggle(
      [gauge],
      () => {
        fill.style.width = `${target}%`;
        cap.style.rotate = `${target * ROLL_DEGREES_PER_PERCENT}deg`;
      },
      () => {
        fill.style.width = "0%";
        cap.style.rotate = "0deg";
      },
    );
  }
}
