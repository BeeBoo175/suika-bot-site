import { ALL_FRUITS } from "../fruits";
import { REDUCED } from "./observe";

/** A press that moves less than this is a click; more is a drag, which scrubs the strip instead. */
const CLICK_SLOP_PX = 5;
const TWIN_DROP_PX = 90;
const TWIN_FALL_MS = 320;
const SPARK_MS = 380;
const SPARK_ARC_PX = 22;
const SPARK_SIZE_PX = 12;
const GOLD = "var(--gold-deep)";

const settled = (animation: Animation) => animation.finished.then(() => undefined);

/** Merges can overlap when clicks come quickly, so the tooltip waits for all of them. */
let activeMerges = 0;

async function merge(link: HTMLElement): Promise<void> {
  const arrow = link.nextElementSibling;
  const target = arrow?.nextElementSibling;
  const run = link.parentElement;
  const sprite = link.querySelector("img");
  const targetSprite = target?.querySelector("img");
  if (!(arrow instanceof HTMLElement) || !arrow.classList.contains("arrow") || !run || !sprite) {
    return;
  }
  if (!(target instanceof HTMLElement) || !target.classList.contains("link") || !targetSprite) {
    return;
  }
  const points = ALL_FRUITS[Number(link.dataset.fruit)].score;

  // the hover tooltip sits where the twin falls and the points rise, so it steps aside meanwhile
  const chain = link.closest(".chain");
  activeMerges += 1;
  chain?.classList.add("merging");
  try {
    await play(link, arrow, target, sprite, targetSprite, run, points);
  } finally {
    activeMerges -= 1;
    if (activeMerges === 0) {
      chain?.classList.remove("merging");
    }
  }
}

async function play(
  link: HTMLElement,
  arrow: HTMLElement,
  target: HTMLElement,
  sprite: HTMLImageElement,
  targetSprite: HTMLImageElement,
  run: HTMLElement,
  points: number,
): Promise<void> {
  const twin = sprite.cloneNode() as HTMLImageElement;
  twin.classList.add("ticker-twin");
  link.append(twin);
  await settled(
    twin.animate(
      [{ transform: `translateY(-${TWIN_DROP_PX}px) rotate(-40deg)` }, { transform: "translateY(0) rotate(0deg)" }],
      { duration: TWIN_FALL_MS, easing: "cubic-bezier(0.55, 0, 0.9, 0.6)", fill: "forwards" },
    ),
  );
  twin.remove();
  sprite.animate([{ scale: "1.18 0.82" }, { scale: "1" }], { duration: 220, easing: "ease-out" });

  arrow.animate([{ color: GOLD }, { color: GOLD, offset: 0.7 }, { color: getComputedStyle(arrow).color }], { duration: 520 });
  const spark = document.createElement("span");
  spark.className = "ticker-spark";
  const fromX = link.offsetLeft + sprite.offsetWidth / 2 - SPARK_SIZE_PX / 2;
  const toX = target.offsetLeft + targetSprite.offsetWidth / 2 - SPARK_SIZE_PX / 2;
  spark.style.left = `${fromX}px`;
  spark.style.top = `${link.offsetTop + link.offsetHeight / 2 - SPARK_SIZE_PX / 2}px`;
  run.append(spark);
  await settled(
    spark.animate(
      [
        { transform: "translate(0, 0)" },
        { transform: `translate(${(toX - fromX) / 2}px, -${SPARK_ARC_PX}px)`, offset: 0.5 },
        { transform: `translate(${toX - fromX}px, 0)` },
      ],
      { duration: SPARK_MS, easing: "ease-in-out", fill: "forwards" },
    ),
  );
  spark.remove();

  targetSprite.animate([{ scale: "0.7" }, { scale: "1.35", offset: 0.55 }, { scale: "1" }], {
    duration: 420,
    easing: "ease-out",
  });
  link.querySelector("b")?.animate([{ scale: "1" }, { scale: "1.25" }, { scale: "1" }], { duration: 300 });
  const plus = document.createElement("span");
  plus.className = "ticker-plus";
  plus.textContent = `+${points}`;
  link.append(plus);
  await settled(
    plus.animate(
      [
        { transform: "translateY(0)", opacity: 1 },
        { transform: "translateY(-18px)", opacity: 0 },
      ],
      { duration: 800, easing: "ease-out", fill: "forwards" },
    ),
  );
  plus.remove();
}

export function initTickerMerge(): void {
  const chain = document.querySelector<HTMLElement>(".chain");
  if (!chain || REDUCED) {
    return;
  }
  let origin: { x: number; y: number } | null = null;
  chain.addEventListener("pointerdown", (event) => {
    origin = { x: event.clientX, y: event.clientY };
  });
  chain.addEventListener("pointerup", (event) => {
    const start = origin;
    origin = null;
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > CLICK_SLOP_PX) {
      return;
    }
    const link = (event.target as Element).closest<HTMLElement>(".link");
    if (link) {
      void merge(link);
    }
  });
}
