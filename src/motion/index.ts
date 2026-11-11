import { initDropPath } from "./drop-path";
import { initReveals } from "./reveal";

export function initMotion(): void {
  initReveals();
  initDropPath();
}
