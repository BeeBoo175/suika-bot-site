import { REDUCED, clamp, observeToggle } from "./observe";

const COUNT_UP_MS = 1300;

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function initCounters(): void {
  for (const bold of document.querySelectorAll<HTMLElement>(".pill b")) {
    const textNode = [...bold.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
    if (!textNode?.textContent) {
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
    let run = 0;
    observeToggle(
      [bold],
      () => {
        const mine = ++run;
        const started = performance.now();
        const tick = (now: number) => {
          if (mine !== run) {
            return;
          }
          const t = clamp((now - started) / COUNT_UP_MS, 0, 1);
          span.textContent = Math.round(target * easeOut(t)).toLocaleString("en-US");
          if (t < 1) {
            requestAnimationFrame(tick);
          }
        };
        requestAnimationFrame(tick);
      },
      () => {
        run += 1;
        span.textContent = "0";
      },
    );
  }
}
