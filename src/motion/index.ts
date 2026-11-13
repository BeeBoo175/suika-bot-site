import { initCounters } from "./counters";
import { initDropPath } from "./drop-path";
import { initGauges } from "./gauges";
import { initParallax } from "./parallax";
import { initReveals } from "./reveal";
import { initTicker } from "./ticker";
import { initTilt } from "./tilt";

export function initMotion(): void {
  initTicker();
  initReveals();
  initCounters();
  initGauges();
  initTilt();
  initDropPath();
  initParallax();
}
