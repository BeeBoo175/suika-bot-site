/** Records a game played by a model on the bot's exact engine, with the overlay's own advisor on the same Rapier physics, so a recording shows what a live game shows. */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEngine } from "@suika/sim-engine";
import type { Recording } from "../src/recording";
import { type Options, parseArgs } from "./record/args";
import { recordGame } from "./record/game";

function describe(options: Options, modelSha256: string): Record<string, unknown> {
  return {
    model: path.basename(options.model),
    modelSha256,
    recordedAt: new Date().toISOString(),
    engine: "rapier2d 0.11.2, bot RealGame",
    advisor: { searchTopK: options.topK, searchPly2K: options.ply2K, riskAversion: options.risk ?? "advisor default" },
    startBoard: options.startReplay ? `${path.basename(options.startReplay)} after ${options.startDrop} drops` : "empty jar",
    selection: options.tries > 1 ? `best score of ${options.tries} seeds starting at ${options.seed}` : `seed ${options.seed}`,
  };
}

function scoreOf(recording: Recording): number {
  return recording.meta["score"] as number;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const bytes = new Uint8Array(readFileSync(options.model));
  await loadEngine();

  let best: Recording | null = null;
  for (let attempt = 0; attempt < options.tries; attempt += 1) {
    const seed = options.seed + attempt;
    const started = Date.now();
    const recording = await recordGame(bytes, options, seed);
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(
      `seed ${seed}: ${recording.drops.length} drops, score ${scoreOf(recording)}, ${recording.over ? "died" : "alive at the cap"}, ${seconds}s`,
    );
    if (!best || scoreOf(recording) > scoreOf(best)) {
      best = recording;
    }
  }
  if (!best) {
    throw new Error("Nothing recorded");
  }

  const sha = createHash("sha256").update(bytes).digest("hex");
  const finished: Recording = { ...best, meta: { ...best.meta, ...describe(options, sha) } };
  const json = JSON.stringify(finished);
  mkdirSync(path.dirname(options.out), { recursive: true });
  writeFileSync(options.out, json);
  console.log(`wrote ${options.out} (${(json.length / 1024).toFixed(0)} KB)`);
}

await main();
