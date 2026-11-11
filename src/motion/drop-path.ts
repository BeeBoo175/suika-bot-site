import { REDUCED, clamp } from "./observe";

const LAND_AT = 0.95;
/** Must match the fall delay and duration in move.css. */
const FALL_DELAY_MS = 200;
const FALL_MS = 600;
const READING_LINE = 0.65;
/** The dotted line stops this far above the section's bottom, where the landing circle sits. */
const LANDING_RESERVE_PX = 100;
const STEP_LEAD_PX = 24;

export function initDropPath(): void {
  const drop = document.querySelector<HTMLElement>(".drop");
  const landing = document.querySelector<HTMLElement>(".landing");
  const landingImg = landing?.querySelector("img");
  if (!drop || !landing || !landingImg) {
    return;
  }
  const steps = [...drop.querySelectorAll<HTMLElement>(".step")];
  const reachable = () => drop.offsetHeight - LANDING_RESERVE_PX;
  let landed = false;
  let mergeTimer = 0;

  const update = () => {
    const box = drop.getBoundingClientRect();
    const progress = REDUCED ? 1 : clamp((innerHeight * READING_LINE - box.top) / reachable(), 0, 1);
    drop.style.setProperty("--p", String(progress));
    const tip = progress * reachable();
    for (const step of steps) {
      step.classList.toggle("in", tip >= step.offsetTop + STEP_LEAD_PX);
    }
    const reached = progress >= LAND_AT;
    landing.classList.toggle("show", reached);
    if (reached && !landed) {
      landed = true;
      landing.classList.add("fall");
      mergeTimer = window.setTimeout(() => {
        landingImg.src = "/fruit/apple.png";
        landing.classList.add("merged");
      }, FALL_DELAY_MS + FALL_MS);
    } else if (!reached && landed) {
      landed = false;
      window.clearTimeout(mergeTimer);
      landing.classList.remove("fall", "merged");
      landingImg.src = "/fruit/persimmon.png";
    }
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}
