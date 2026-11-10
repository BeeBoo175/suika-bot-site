import { required } from "./dom";
import { ALL_FRUITS, radiusOf, spriteSize } from "./fruits";
import type { FruitRow, RecordedDrop, Recording } from "./recording";

interface Sprite {
  readonly outer: HTMLElement;
  readonly img: HTMLImageElement;
}

export class JarView {
  private readonly pile: HTMLElement;
  private readonly heldLayer: HTMLElement;
  private readonly guide: SVGLineElement;
  private readonly path: SVGPathElement;
  private readonly ghost: SVGCircleElement;
  private readonly sprites = new Map<number, Sprite>();
  private heldType: number | null = null;
  private heldSprite: Sprite | null = null;

  constructor(
    mount: HTMLElement,
    private readonly world: Recording["world"],
  ) {
    mount.innerHTML = `
      <img class="jar-back" src="/ui/jar-back.png" alt="" />
      <div class="world">
        <div class="pile"></div>
        <svg viewBox="0 0 ${world.width} ${world.height}" aria-hidden="true">
          <line class="guide-line" />
          <path class="path-line" />
          <circle class="ghost" />
        </svg>
        <div class="held-layer"></div>
      </div>
      <img class="jar-front" src="/ui/jar-front.png" alt="" />`;
    const stage = required<HTMLElement>(".world", mount);
    this.pile = required<HTMLElement>(".pile", mount);
    this.heldLayer = required<HTMLElement>(".held-layer", mount);
    this.guide = required<SVGLineElement>(".guide-line", mount);
    this.path = required<SVGPathElement>(".path-line", mount);
    this.ghost = required<SVGCircleElement>(".ghost", mount);
    const fit = () => {
      stage.style.transform = `scale(${mount.clientWidth / world.width})`;
    };
    new ResizeObserver(fit).observe(mount);
    fit();
  }

  private makeSprite(type: number): Sprite {
    const outer = document.createElement("div");
    outer.className = "sprite";
    const img = document.createElement("img");
    const size = spriteSize(type);
    img.src = `/fruit/${ALL_FRUITS[type].id}.png`;
    img.alt = "";
    img.style.width = `${size.width}px`;
    img.style.left = `${-size.width / 2}px`;
    img.style.top = `${-size.height / 2}px`;
    outer.append(img);
    return { outer, img };
  }

  setRows(rows: readonly FruitRow[], popNew: boolean): void {
    const present = new Set<number>();
    for (const [id, type, x, y, angle] of rows) {
      present.add(id);
      let sprite = this.sprites.get(id);
      if (!sprite) {
        sprite = this.makeSprite(type);
        if (popNew) {
          sprite.img.classList.add("pop");
        }
        this.pile.append(sprite.outer);
        this.sprites.set(id, sprite);
      }
      sprite.outer.style.transform = `translate(${x}px, ${y}px)`;
      sprite.img.style.rotate = `${angle}rad`;
    }
    for (const [id, sprite] of this.sprites) {
      if (!present.has(id)) {
        sprite.outer.remove();
        this.sprites.delete(id);
      }
    }
  }

  setHeld(type: number | null, x: number): void {
    if (type !== this.heldType) {
      this.heldLayer.replaceChildren();
      this.heldSprite = null;
      this.heldType = type;
      if (type !== null) {
        this.heldSprite = this.makeSprite(type);
        this.heldLayer.append(this.heldSprite.outer);
      }
    }
    this.heldSprite?.outer.style.setProperty("transform", `translate(${x}px, ${this.world.spawnY}px)`);
  }

  showAdvice(drop: RecordedDrop): void {
    const { advice } = drop;
    this.guide.setAttribute("x1", String(advice.x));
    this.guide.setAttribute("x2", String(advice.x));
    this.guide.setAttribute("y1", String(this.world.spawnY));
    this.guide.setAttribute("y2", String(advice.end[1]));
    this.path.setAttribute("d", advice.path.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" "));
    this.ghost.setAttribute("cx", String(advice.end[0]));
    this.ghost.setAttribute("cy", String(advice.end[1]));
    this.ghost.setAttribute("r", String(radiusOf(drop.held)));
    this.ghost.classList.toggle("rest", !advice.endsInMerge);
    this.setMarks(true);
  }

  hideMarks(): void {
    this.setMarks(false);
  }

  private setMarks(on: boolean): void {
    for (const mark of [this.guide, this.path, this.ghost]) {
      mark.classList.toggle("on", on);
    }
  }
}
