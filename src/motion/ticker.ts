import { ALL_FRUITS, type Fruit } from "../fruits";

export const TICKER_SPEED_PX_PER_S = 26;

/** The blueberry ends the ladder: it never merges again, so it has no points badge. */
function item(fruit: Fruit, index: number): string {
  const points = fruit.score > 0 ? `<b>${fruit.score}</b>` : "";
  return `<span class="link" data-fruit="${index}"><img src="/fruit/${fruit.id}.png" alt="" />${points}</span>`;
}

const RUN_HTML =
  ALL_FRUITS.map(item).join('<i class="arrow" aria-hidden="true">&rsaquo;</i>') + '<img class="seam" src="/ui/star.png" alt="" />';

/** The strip repeats the run until it covers the viewport with one run to spare, then slides exactly one run, so the loop is seamless at any width. */
export function initTicker(): void {
  const track = document.getElementById("chain");
  if (!track) {
    return;
  }

  const render = (copies: number, runWidth: number) => {
    // only the first run is read out; the rest exist to fill the strip
    track.innerHTML = Array.from(
      { length: copies },
      (_, index) => `<div class="run"${index === 0 ? "" : ' aria-hidden="true"'}>${RUN_HTML}</div>`,
    ).join("");
    track.style.setProperty("--run", `${runWidth}px`);
    track.style.setProperty("--ticker-s", `${runWidth / TICKER_SPEED_PX_PER_S}s`);
  };

  // measure one run once its pictures have loaded, since the strip's width depends on them
  render(1, 0);
  const sprites = [...track.querySelectorAll("img")];
  void Promise.all(sprites.map((img) => img.decode().catch(() => undefined))).then(() => {
    const runWidth = (track.firstElementChild as HTMLElement).offsetWidth;
    let copies = 0;
    const fit = () => {
      const needed = Math.ceil(innerWidth / runWidth) + 1;
      if (needed !== copies) {
        copies = needed;
        render(copies, runWidth);
      }
    };
    fit();
    addEventListener("resize", fit);
  });
}
