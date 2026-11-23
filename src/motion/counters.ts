import { REDUCED, clamp, observeOnce } from "./observe";

const COUNT_UP_MS = 1100;

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function initCounters(): void {
  for (const bold of document.querySelectorAll<HTMLElement>(".pill b")) {
    const textNode = [...bold.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
    if (!textNode?.textContent) {
      continue;
    }
    // only whole numbers count up; a figure such as "60.0%" or "+13.7" is shown as written
    if (!/^[\d,]+$/.test(textNode.textContent.trim())) {
      continue;
    }
    const target = Number(textNode.textContent.replace(/,/g, ""));
    const span = document.createElement("span");
    span.textContent = textNode.textContent;
    bold.replaceChild(span, textNode);
    if (REDUCED) {
      continue;
    }
    span.textContent = "0";
    observeOnce([bold], () => {
      const started = performance.now();
      const tick = (now: number) => {
        const t = clamp((now - started) / COUNT_UP_MS, 0, 1);
        span.textContent = Math.round(target * easeOut(t)).toLocaleString("en-US");
        if (t < 1) {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
    }, 0.2, "0px 0px -8% 0px");
  }
}
