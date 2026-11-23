import { REDUCED, observeOnce } from "./observe";

const ROLL_DEGREES_PER_PERCENT = 9;
const FULL_TURN_DEGREES = 360;
const GAUGE_STAGGER_MS = 180;

interface Gauge {
  readonly fill: HTMLElement;
  readonly cap: HTMLElement;
  readonly target: number;
}

function readGauge(element: Element): Gauge | null {
  const fill = element.querySelector<HTMLElement>(".track i");
  const cap = element.querySelector<HTMLElement>(".cap");
  return fill && cap ? { fill, cap, target: Number(fill.dataset.width) } : null;
}

function fill({ fill: bar, cap, target }: Gauge): void {
  bar.style.width = `${target}%`;
  // whole turns only, so the fruit comes to rest upright
  const turns = Math.max(1, Math.round((target * ROLL_DEGREES_PER_PERCENT) / FULL_TURN_DEGREES));
  cap.style.rotate = `${turns * FULL_TURN_DEGREES}deg`;
}

export function initGauges(): void {
  for (const group of document.querySelectorAll<HTMLElement>(".gauges")) {
    const gauges = [...group.querySelectorAll(".gauge")].flatMap((element) => readGauge(element) ?? []);
    if (REDUCED) {
      gauges.forEach(fill);
      continue;
    }
    observeOnce([group], () => {
      gauges.forEach((gauge, index) => window.setTimeout(() => fill(gauge), index * GAUGE_STAGGER_MS));
    }, 0, "0px 0px -12% 0px");
  }
}
