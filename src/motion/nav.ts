import { REDUCED } from "./observe";

const SECTION_IDS = ["how", "overlay", "move", "results", "tests", "install"];
const CURRENT_LINE = 0.35;

/** The hash is only rewritten on scroll, never on load, so opening a link with a hash still lands on it. */
export function initNavSpy(): void {
  const links = new Map(
    SECTION_IDS.map((id) => [id, document.querySelector<HTMLElement>(`.nav nav a[href="#${id}"]`)]),
  );
  const update = (syncUrl: boolean) => {
    let current: string | null = null;
    for (const id of SECTION_IDS) {
      const section = document.getElementById(id);
      if (section && section.getBoundingClientRect().top <= innerHeight * CURRENT_LINE) {
        current = id;
      }
    }
    for (const [id, link] of links) {
      link?.classList.toggle("active", id === current);
    }
    const wanted = current ? `#${current}` : "";
    if (syncUrl && location.hash !== wanted) {
      history.replaceState(null, "", wanted || location.pathname + location.search);
    }
  };
  addEventListener("scroll", () => update(true), { passive: true });
  update(false);
}

/** CSS smooth scrolling would also animate the jump when a URL with a hash loads, so it is done on click only. */
export function initAnchors(): void {
  const behavior = REDUCED ? "auto" : "smooth";
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
    link.addEventListener("click", (event) => {
      if (link.getAttribute("aria-disabled") === "true") {
        event.preventDefault();
        return;
      }
      const hash = link.getAttribute("href") ?? "#";
      event.preventDefault();
      if (hash === "#" || hash === "#top") {
        scrollTo({ top: 0, behavior });
        history.replaceState(null, "", location.pathname + location.search);
        document.getElementById("top")?.focus({ preventScroll: true });
        return;
      }
      const target = document.querySelector<HTMLElement>(hash);
      if (target) {
        target.scrollIntoView({ behavior, block: "start" });
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
        }
        target.focus({ preventScroll: true });
      }
      history.replaceState(null, "", hash);
    });
  }
}
