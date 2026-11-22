import { REDUCED } from "./observe";

const TILT_SELECTOR = ".step .card, .pill, .how-item, .chips li, .legend svg";
const PERSPECTIVE_PX = 800;
const MAX_TILT_X_DEG = 8;
const MAX_TILT_Y_DEG = 10;
const LIFT_PX = 3;

export function initTilt(): void {
  if (REDUCED || window.matchMedia("(hover: none)").matches) {
    return;
  }
  for (const el of document.querySelectorAll<HTMLElement>(TILT_SELECTOR)) {
    el.classList.add("tilt");
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width - 0.5;
      const py = (event.clientY - box.top) / box.height - 0.5;
      el.style.transform = `perspective(${PERSPECTIVE_PX}px) rotateX(${-py * MAX_TILT_X_DEG}deg) rotateY(${px * MAX_TILT_Y_DEG}deg) translateY(-${LIFT_PX}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  }
}
