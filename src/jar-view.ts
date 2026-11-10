import { required } from "./dom";
import { ALL_FRUITS, spriteSize } from "./fruits";
import type { FruitRow, Recording } from "./recording";

interface Sprite {
  readonly outer: HTMLElement;
  readonly img: HTMLImageElement;
}

export class JarView {
  private readonly pile: HTMLElement;
  private readonly sprites = new Map<number, Sprite>();

  constructor(mount: HTMLElement, world: Recording["world"]) {
    mount.innerHTML = `
      <img class="jar-back" src="/ui/jar-back.png" alt="" />
      <div class="world">
        <div class="pile"></div>
      </div>
      <img class="jar-front" src="/ui/jar-front.png" alt="" />`;
    const stage = required<HTMLElement>(".world", mount);
    this.pile = required<HTMLElement>(".pile", mount);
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
}
