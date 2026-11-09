import { FLOOR_TOP_Y, LEFT_WALL_INNER_X, RIGHT_WALL_INNER_X } from "@suika/core";

/** Where the engine's world lands in the site's jar artwork (628 x 886 px, inner walls at 38 and 590). */
export const ART = { width: 628, height: 886, left: 38, right: 590, floor: 858 } as const;

const PX_PER_UNIT = (ART.right - ART.left) / (RIGHT_WALL_INNER_X - LEFT_WALL_INNER_X);
const WATERMELON_TYPE = 11;
const BLUEBERRY_TYPE = 23;

export const round = (value: number, places: number) => Math.round(value * 10 ** places) / 10 ** places;

export const toX = (x: number) => ART.left + (x - LEFT_WALL_INNER_X) * PX_PER_UNIT;

export const toY = (y: number) => ART.floor - (FLOOR_TOP_Y - y) * PX_PER_UNIT;

export function acrossPercent(x: number): number {
  return Math.round(((x - LEFT_WALL_INNER_X) / (RIGHT_WALL_INNER_X - LEFT_WALL_INNER_X)) * 100);
}

/** The engine numbers its fruit differently, with rotten variants in between, which never occur here. */
export function fruitIndex(type: number): number {
  if (type >= 1 && type <= WATERMELON_TYPE) {
    return type - 1;
  }
  if (type === BLUEBERRY_TYPE) {
    return WATERMELON_TYPE;
  }
  throw new Error(`Unexpected fruit type ${type}`);
}
