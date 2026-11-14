const SECTION_IDS = ["overlay", "move", "results", "tests", "install"];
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
