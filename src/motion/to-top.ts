const SHOW_AFTER_VIEWPORTS = 0.8;

/** It is a plain link to #top, so the anchor handling scrolls smoothly and clears the hash, and it must be created before that runs. */
export function initToTop(): void {
  const link = document.createElement("a");
  link.className = "to-top";
  link.href = "#top";
  link.setAttribute("aria-label", "Back to top");
  link.innerHTML = '<span class="to-top-arrow" aria-hidden="true"></span>';
  document.body.append(link);

  const update = () => link.classList.toggle("show", scrollY > innerHeight * SHOW_AFTER_VIEWPORTS);
  addEventListener("scroll", update, { passive: true });
  update();
}
