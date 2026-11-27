import { REDUCED } from "./observe";

/** The sections are whatever the nav links to on this page, so each page has its own set. */
const SECTION_IDS = [...document.querySelectorAll<HTMLAnchorElement>('.nav nav a[href^="#"]')].map((link) =>
  link.getAttribute("href")!.slice(1),
);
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
      // the install button's address is set to the bookmark's script after this runs, so it is no anchor
      if (!hash.startsWith("#")) {
        return;
      }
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

export function initMenu(): void {
  const header = document.querySelector<HTMLElement>(".nav");
  const toggle = header?.querySelector<HTMLButtonElement>(".nav-toggle");
  if (!header || !toggle) {
    return;
  }
  const setOpen = (open: boolean) => {
    header.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(!header.classList.contains("open")));
  header.querySelectorAll("nav a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target as Node)) {
      setOpen(false);
    }
  });
  addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia("(min-width: 901px)").addEventListener("change", () => setOpen(false));
}
