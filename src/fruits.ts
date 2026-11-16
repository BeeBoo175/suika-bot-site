/** Copied from the bot's packages/core so this site never imports the bot's code. */
export interface Fruit {
  readonly id: string;
  readonly name: string;
  readonly spriteWidth: number;
  readonly spriteHeight: number;
  readonly hitbox: number;
  readonly score: number;
}

export const FRUITS: readonly Fruit[] = [
  { id: "cherry", name: "Cherry", spriteWidth: 98, spriteHeight: 136, hitbox: 0.5007, score: 1 },
  { id: "strawberry", name: "Strawberry", spriteWidth: 132, spriteHeight: 150, hitbox: 0.5, score: 3 },
  { id: "grape", name: "Grape", spriteWidth: 200, spriteHeight: 228, hitbox: 0.5, score: 6 },
  { id: "orange", name: "Orange", spriteWidth: 208, spriteHeight: 225, hitbox: 0.5, score: 10 },
  { id: "persimmon", name: "Persimmon", spriteWidth: 265, spriteHeight: 286, hitbox: 0.5, score: 15 },
  { id: "apple", name: "Apple", spriteWidth: 341, spriteHeight: 350, hitbox: 0.5, score: 21 },
  { id: "yuzu", name: "Yuzu", spriteWidth: 394, spriteHeight: 418, hitbox: 0.5, score: 28 },
  { id: "peach", name: "Peach", spriteWidth: 484, spriteHeight: 471, hitbox: 0.4839, score: 36 },
  { id: "pineapple", name: "Pineapple", spriteWidth: 536, spriteHeight: 609, hitbox: 0.5, score: 45 },
  { id: "honeydew", name: "Honeydew", spriteWidth: 660, spriteHeight: 661, hitbox: 0.5, score: 55 },
  { id: "watermelon", name: "Watermelon", spriteWidth: 778, spriteHeight: 777, hitbox: 0.4992, score: 66 },
];

/** Two watermelons merge into a blueberry, which never merges again. */
const BLUEBERRY: Fruit = {
  id: "blueberry",
  name: "Blueberry",
  spriteWidth: 150,
  spriteHeight: 150,
  hitbox: 0.3728,
  score: 0,
};

/** Indexed by the fruit index a recording stores: 0 cherry up to 10 watermelon, 11 blueberry. */
export const ALL_FRUITS: readonly Fruit[] = [...FRUITS, BLUEBERRY];

export function mergeResult(index: number): Fruit {
  return ALL_FRUITS[index + 1];
}

/** Game sprite pixels to jar-art pixels, derived from the game's world-to-stage scale. */
const SPRITE_TO_JAR = 0.4182;

export function radiusOf(type: number): number {
  const fruit = ALL_FRUITS[type];
  return fruit.spriteWidth * fruit.hitbox * SPRITE_TO_JAR;
}

/** Sprites are not square, and the game centres each on its body, so both sides matter. */
export function spriteSize(type: number): { width: number; height: number } {
  const fruit = ALL_FRUITS[type];
  return { width: fruit.spriteWidth * SPRITE_TO_JAR, height: fruit.spriteHeight * SPRITE_TO_JAR };
}
