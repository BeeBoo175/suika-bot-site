import { getFruitSpec } from "@suika/core";

/** A restored board has no score of its own, so this lets a recording that opens mid-game show a score that fits it. */
export function impliedScore(types: readonly number[]): number {
  const built = new Map<number, number>([[1, 0]]);
  const worth = (type: number): number => {
    const known = built.get(type);
    if (known !== undefined) {
      return known;
    }
    const value = 2 * worth(type - 1) + getFruitSpec(type - 1).score;
    built.set(type, value);
    return value;
  };
  return types.reduce((sum, type) => sum + worth(type), 0);
}
