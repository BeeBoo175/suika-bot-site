import { initCounters } from "./counters";
import { initDropPath } from "./drop-path";
import { initGauges } from "./gauges";
import { initAnchors, initNavSpy } from "./nav";
import { initParallax } from "./parallax";
import { initReveals } from "./reveal";
import { initTicker } from "./ticker";
import { initTickerTip } from "./ticker-tip";
import { initTilt } from "./tilt";

export function initMotion(): void {
  initTicker();
  initTickerTip();
  initReveals();
  initCounters();
  initGauges();
  initTilt();
  initDropPath();
  initNavSpy();
  initParallax();
  initAnchors();
}
