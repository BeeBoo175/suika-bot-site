import { ALL_FRUITS, mergeResult } from "../fruits";

const TIP_GAP_PX = 10;
const EDGE_MARGIN_PX = 8;

function plural(name: string): string {
  if (name.endsWith("y")) {
    return `${name.slice(0, -1)}ies`;
  }
  return name.endsWith("ch") ? `${name}es` : `${name}s`;
}

function withArticle(name: string): string {
  return `${/^[aeiou]/.test(name) ? "an" : "a"} ${name}`;
}

function describeMerge(index: number): string {
  if (index === ALL_FRUITS.length - 1) {
    return "A blueberry never merges again";
  }
  const fruit = ALL_FRUITS[index];
  const result = mergeResult(index);
  return `Two ${plural(fruit.name.toLowerCase())} make ${withArticle(result.name.toLowerCase())}, +${fruit.score}`;
}

/** The strip slides under a still pointer, so the fruit under it is looked up every frame instead of relying on :hover. */
export function initTickerTip(): void {
  const chain = document.querySelector<HTMLElement>(".chain");
  if (!chain) {
    return;
  }
  const tip = document.createElement("div");
  tip.className = "chain-tip";
  document.body.append(tip);

  let pointer: { x: number; y: number } | null = null;
  let hot: HTMLElement | null = null;
  let frame = 0;

  const setHot = (link: HTMLElement | null) => {
    if (link === hot) {
      return;
    }
    hot?.classList.remove("hot");
    hot = link;
    link?.classList.add("hot");
    link?.querySelector("img")?.animate(
      [{ rotate: "0deg" }, { rotate: "-12deg", offset: 0.3 }, { rotate: "9deg", offset: 0.65 }, { rotate: "0deg" }],
      { duration: 450, easing: "ease-in-out" },
    );
  };

  const update = () => {
    frame = 0;
    if (!pointer) {
      return;
    }
    const found = document.elementFromPoint(pointer.x, pointer.y)?.closest<HTMLElement>(".link") ?? null;
    const busy = chain.classList.contains("grabbing") || chain.classList.contains("merging");
    const link = found && chain.contains(found) && !busy ? found : null;
    setHot(link);
    if (link) {
      const text = describeMerge(Number(link.dataset.fruit));
      if (tip.textContent !== text) {
        tip.textContent = text;
      }
      const box = link.getBoundingClientRect();
      const x = Math.min(
        Math.max(box.left + box.width / 2 - tip.offsetWidth / 2, EDGE_MARGIN_PX),
        innerWidth - tip.offsetWidth - EDGE_MARGIN_PX,
      );
      tip.style.transform = `translate(${x}px, ${box.top - tip.offsetHeight - TIP_GAP_PX}px)`;
    }
    tip.classList.toggle("on", link !== null);
    frame = requestAnimationFrame(update);
  };

  const follow = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) {
      frame = requestAnimationFrame(update);
    }
  };
  chain.addEventListener("pointerenter", follow);
  chain.addEventListener("pointermove", follow);
  chain.addEventListener("pointerleave", () => {
    pointer = null;
    setHot(null);
    tip.classList.remove("on");
  });
}
