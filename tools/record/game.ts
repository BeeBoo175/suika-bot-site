import { DANGER_LINE_Y, SPAWN_Y } from "@suika/core";
import { RealGame } from "@suika/engine";
import { FruitQueue } from "@suika/sim-queue";
import { ReplayBoards } from "@suika/sim-replay";
import { createOnnxDropAdvisor } from "@suika/overlay-advisor";
import type { FruitRow, RecordedAdvice, RecordedDrop, Recording } from "../../src/recording";
import type { Options } from "./args";
import { ART, acrossPercent, fruitIndex, round, toX, toY } from "./geometry";
import { IdTracker } from "./ids";
import { impliedScore } from "./score";
import { createSession } from "./session";

/** The overlay's own thresholds for a board that counts as calm (see overlay `onnx-advisor`). */
const CALM_LINEAR_LIMIT = 0.015;
const CALM_ANGULAR_LIMIT = 4;
const STEP_CAP = 1800;
const PHYSICS_HZ = 60;
/** Every other physics step is kept, which is 30 frames a second. */
const FRAME_EVERY_STEPS = 2;
const MIN_DROP_STEPS = 20;
/** A drop ends only after the board has stayed calm this long, so no fruit is caught mid-fall. */
const CALM_HOLD_STEPS = 45;
/** The advisor answers on a later tick, once it has seen the same board a few times in a row. */
const ADVICE_POLL_CAP = 4000;

function snapshotOf(game: RealGame) {
  return game.snapshot().map((fruit) => ({ type: fruit.type, x: fruit.x, y: fruit.y, angle: fruit.angle }));
}

function observationOf(game: RealGame, held: number, next: number) {
  return {
    fruits: game.snapshot().map((fruit) => ({
      type: fruit.type,
      x: fruit.x,
      y: fruit.y,
      motion: { vx: fruit.vx, vy: fruit.vy, angle: fruit.angle, angularVelocity: fruit.angularVelocity },
    })),
    held,
    next,
    heldX: null,
    score: game.score,
    mapping: null,
    rapierUrl: "",
    capture: () => game.capture(),
  };
}

function isCalm(game: RealGame): boolean {
  return !game.hasFallingFruit && game.isCalm(CALM_LINEAR_LIMIT, CALM_ANGULAR_LIMIT);
}

function settle(game: RealGame): void {
  for (let steps = 0; steps < STEP_CAP && !isCalm(game); steps += 1) {
    game.step();
  }
}

function startBoard(options: Options) {
  if (!options.startReplay) {
    return [];
  }
  return new ReplayBoards()
    .boardAt(options.startReplay, options.startDrop)
    .map((fruit) => ({ ...fruit, vx: 0, vy: 0, angle: 0, angularVelocity: 0 }));
}

type Advisor = ReturnType<typeof createOnnxDropAdvisor>;
type OverlayAdvice = NonNullable<ReturnType<Advisor["advise"]>>;

async function adviceFor(advisor: Advisor, observation: ReturnType<typeof observationOf>): Promise<OverlayAdvice> {
  for (let poll = 0; poll < ADVICE_POLL_CAP; poll += 1) {
    const advice = advisor.advise(observation);
    if (advice) {
      return advice;
    }
    await new Promise((resolve) => setImmediate(resolve));
  }
  throw new Error("The advisor gave no advice for this board");
}

function recordedAdvice(advice: OverlayAdvice): RecordedAdvice {
  const trajectory = advice.trajectory;
  const landing: [number, number] = trajectory
    ? [round(toX(trajectory.end.x), 1), round(toY(trajectory.end.y), 1)]
    : [round(toX(advice.x), 1), round(toY(SPAWN_Y), 1)];
  return {
    x: round(toX(advice.x), 1),
    across: acrossPercent(advice.x),
    endsInMerge: trajectory?.endsInMerge ?? false,
    path: (trajectory?.points ?? []).map((point): [number, number] => [round(toX(point.x), 1), round(toY(point.y), 1)]),
    end: landing,
  };
}

function playDrop(game: RealGame, ids: IdTracker): { frames: FruitRow[][]; died: boolean } {
  const frames: FruitRow[][] = [ids.assign(snapshotOf(game))];
  let calmSteps = 0;
  for (let step = 1; step < STEP_CAP; step += 1) {
    game.step();
    if (step % FRAME_EVERY_STEPS === 0) {
      frames.push(ids.assign(snapshotOf(game)));
    }
    if (game.isDead) {
      return { frames, died: true };
    }
    calmSteps = step >= MIN_DROP_STEPS && isCalm(game) ? calmSteps + 1 : 0;
    if (calmSteps >= CALM_HOLD_STEPS) {
      break;
    }
  }
  return { frames, died: false };
}

export async function recordGame(bytes: Uint8Array, options: Options, seed: number): Promise<Recording> {
  const advisor = createOnnxDropAdvisor({
    createSession,
    searchTopK: options.topK,
    searchPly2K: options.ply2K,
    ...(options.risk === undefined ? {} : { riskAversion: options.risk }),
  });
  await advisor.loadModelBytes(bytes);

  const queue = new FruitQueue(seed);
  const fruits = startBoard(options);
  const game = new RealGame(fruits);
  const ids = new IdTracker();
  settle(game);
  const scoreOffset = impliedScore(fruits.map((fruit) => fruit.type));
  let start: FruitRow[] = ids.assign(snapshotOf(game));
  let held = queue.next();
  let next = queue.next();

  const drops: RecordedDrop[] = [];
  let played = 0;
  let died = false;
  while (drops.length < options.maxDrops && !died) {
    const advice = await adviceFor(advisor, observationOf(game, held, next));
    const scoreBefore = game.score + scoreOffset;
    const dropped = held;
    const upNext = next;
    game.drop(held, advice.x);
    held = next;
    next = queue.next();

    const result = playDrop(game, ids);
    died = result.died;
    played += 1;
    const frames = result.frames;
    if (played > options.warmup) {
      drops.push({
        held: fruitIndex(dropped),
        next: fruitIndex(upNext),
        scoreBefore,
        scoreAfter: game.score + scoreOffset,
        advice: recordedAdvice(advice),
        frames,
      });
    } else if (played === options.warmup) {
      start = frames.at(-1) ?? [];
    }
  }
  if (died && played <= options.warmup) {
    throw new Error(`Seed ${seed} died during the ${options.warmup} warm-up drops`);
  }

  advisor.dispose();
  game.dispose();
  return {
    version: 1,
    meta: { seed, warmupDrops: options.warmup, scoreOffset, drops: drops.length, score: drops.at(-1)?.scoreAfter ?? 0, died },
    world: {
      width: ART.width,
      height: ART.height,
      left: ART.left,
      right: ART.right,
      floor: ART.floor,
      spawnY: round(toY(SPAWN_Y), 1),
      dangerY: round(toY(DANGER_LINE_Y), 1),
    },
    stepMs: round((1000 / PHYSICS_HZ) * FRAME_EVERY_STEPS, 3),
    start,
    drops,
    over: died,
  };
}
