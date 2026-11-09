import type { FruitRow } from "../../src/recording";
import { fruitIndex, round, toX, toY } from "./geometry";

const SKIP_COST_PX = 60;

interface Tracked {
  id: number;
  type: number;
  x: number;
  y: number;
}

export class IdTracker {
  private previous: Tracked[] = [];
  private nextId = 1;

  /** Fruit keep their order between frames, merged fruit drop out and new ones are appended, so aligning the two lists with the least movement follows each fruit even among same-type neighbours. */
  assign(fruits: readonly { type: number; x: number; y: number; angle: number }[]): FruitRow[] {
    const current = fruits.map((fruit) => ({
      type: fruit.type,
      x: toX(fruit.x),
      y: toY(fruit.y),
      angle: fruit.angle,
    }));
    const matched = this.align(current);
    const next: Tracked[] = [];
    const rows = current.map((fruit, index): FruitRow => {
      const before = matched[index]!;
      const id = before >= 0 ? this.previous[before]!.id : this.nextId++;
      next.push({ id, type: fruit.type, x: fruit.x, y: fruit.y });
      return [id, fruitIndex(fruit.type), round(fruit.x, 1), round(fruit.y, 1), round(fruit.angle, 2)];
    });
    this.previous = next;
    return rows;
  }

  private align(current: readonly { type: number; x: number; y: number }[]): number[] {
    const prev = this.previous;
    const n = prev.length;
    const m = current.length;
    const matchCost = (i: number, j: number) =>
      prev[i]!.type === current[j]!.type ? Math.hypot(prev[i]!.x - current[j]!.x, prev[i]!.y - current[j]!.y) : Infinity;

    const cost = Array.from({ length: n + 1 }, (_, i) => new Array<number>(m + 1).fill(i * SKIP_COST_PX));
    for (let j = 0; j <= m; j += 1) {
      cost[0]![j] = j * SKIP_COST_PX;
    }
    for (let i = 1; i <= n; i += 1) {
      for (let j = 1; j <= m; j += 1) {
        cost[i]![j] = Math.min(
          cost[i - 1]![j - 1]! + matchCost(i - 1, j - 1),
          cost[i - 1]![j]! + SKIP_COST_PX,
          cost[i]![j - 1]! + SKIP_COST_PX,
        );
      }
    }

    const matched = new Array<number>(m).fill(-1);
    for (let i = n, j = m; i > 0 && j > 0; ) {
      if (cost[i]![j] === cost[i - 1]![j - 1]! + matchCost(i - 1, j - 1)) {
        matched[j - 1] = i - 1;
        i -= 1;
        j -= 1;
      } else if (cost[i]![j] === cost[i - 1]![j]! + SKIP_COST_PX) {
        i -= 1;
      } else {
        j -= 1;
      }
    }
    return matched;
  }
}
