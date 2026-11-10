/** A recorded game, as written by `tools/record.ts`. Positions are in jar-art pixels. */

/** [id, fruit index, x, y, angle]: the id follows one fruit from frame to frame. */
export type FruitRow = readonly [number, number, number, number, number];

export interface RecordedAdvice {
  readonly x: number;
  /** The advised column as a share of the jar's inner width, left wall 0, right wall 100. */
  readonly across: number;
  readonly endsInMerge: boolean;
  readonly path: readonly (readonly [number, number])[];
  readonly end: readonly [number, number];
}

export interface RecordedDrop {
  readonly held: number;
  readonly next: number;
  readonly scoreBefore: number;
  readonly scoreAfter: number;
  readonly advice: RecordedAdvice;
  readonly frames: readonly (readonly FruitRow[])[];
}

export interface Recording {
  readonly version: 1;
  readonly meta: Readonly<Record<string, unknown>>;
  readonly world: {
    readonly width: number;
    readonly height: number;
    readonly left: number;
    readonly right: number;
    readonly floor: number;
    readonly spawnY: number;
    readonly dangerY: number;
  };
  readonly stepMs: number;
  readonly start: readonly FruitRow[];
  readonly drops: readonly RecordedDrop[];
  readonly over: boolean;
}

/** The recording the page plays; replaced by `npm run record`. */
export const HERO_RECORDING_URL = "/recordings/hero.json";

export async function loadRecording(url: string): Promise<Recording> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url}: HTTP ${response.status}`);
  }
  const recording = (await response.json()) as Recording;
  if (recording.version !== 1) {
    throw new Error(`Unsupported recording version ${String(recording.version)}`);
  }
  return recording;
}

export function boardBefore(recording: Recording, dropIndex: number): readonly FruitRow[] {
  const previous = recording.drops[dropIndex - 1];
  return previous ? (previous.frames.at(-1) ?? []) : recording.start;
}
