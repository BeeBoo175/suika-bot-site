import { REDUCED, observeToggle } from "./observe";

const REVEAL_SELECTOR = [
  ".h",
  ".sub",
  ".copy p",
  ".how-item",
  ".play-card",
  ".legend li",
  ".jar-card",
  ".chips li",
  ".pill",
  ".gauge",
  ".note",
  ".table-wrap",
  ".steps li",
  ".install .btn",
].join(",");
const REVEAL_THRESHOLD = 0.12;
const STAGGER_MS = 90;

export function initReveals(): void {
  const targets = [...document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)];
  for (const el of targets) {
    const siblings = el.parentElement ? [...el.parentElement.children] : [el];
    el.style.setProperty("--d", `${siblings.indexOf(el) * STAGGER_MS}ms`);
    el.classList.add("rv");
  }
  if (REDUCED) {
    targets.forEach((el) => el.classList.add("in"));
    return;
  }
  observeToggle(
    targets,
    (el) => el.classList.add("in"),
    (el) => el.classList.remove("in"),
    REVEAL_THRESHOLD,
  );
}
