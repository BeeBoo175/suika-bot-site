import { initCounters } from "./counters";
import { initDropPath } from "./drop-path";
import { initGauges } from "./gauges";
import { initAnchors, initNavSpy } from "./nav";
import { initParallax } from "./parallax";
import { initReveals } from "./reveal";
import { initTicker } from "./ticker";
import { initTickerDrag } from "./ticker-drag";
import { initTickerMerge } from "./ticker-merge";
import { initTickerTip } from "./ticker-tip";
import { initTilt } from "./tilt";
import { initToTop } from "./to-top";

export function initMotion(): void {
  initTicker();
  initTickerTip();
  initTickerDrag();
  initTickerMerge();
  initReveals();
  initCounters();
  initGauges();
  initTilt();
  initDropPath();
  initNavSpy();
  initParallax();
  initToTop();
  initAnchors();
}
