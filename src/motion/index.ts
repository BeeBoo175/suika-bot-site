import { initCounters } from "./counters";
import { initDropPath } from "./drop-path";
import { initGauges } from "./gauges";
import { initReveals } from "./reveal";

export function initMotion(): void {
  initReveals();
  initCounters();
  initGauges();
  initDropPath();
}
