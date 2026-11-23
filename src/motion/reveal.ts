import { REDUCED, observeOnce } from "./observe";

/** Each section below the hero fades in as one piece; motion.css hides the same set until it does. */
const SECTION_SELECTOR = "main > section:not(.hero)";
const REVEAL_MARGIN = "0px 0px -8% 0px";

export function initReveals(): void {
  const sections = [...document.querySelectorAll<HTMLElement>(SECTION_SELECTOR)];
  if (REDUCED) {
    sections.forEach((section) => section.classList.add("in"));
    return;
  }
  observeOnce(sections, (section) => section.classList.add("in"), 0, REVEAL_MARGIN);
}
