import path from "node:path";

export interface Options {
  model: string;
  out: string;
  seed: number;
  tries: number;
  maxDrops: number;
  warmup: number;
  startReplay: string | undefined;
  startDrop: number;
  topK: number;
  ply2K: number;
  risk: number | undefined;
}

const DEFAULT_MAX_DROPS = 40;
const DEFAULT_WARMUP_DROPS = 25;
const DEFAULT_START_DROP = 200;
const DEFAULT_TOP_K = 8;
const DEFAULT_PLY2_K = 4;

export function parseArgs(argv: string[]): Options {
  const read = (name: string): string | undefined => {
    const at = argv.indexOf(`--${name}`);
    return at === -1 ? undefined : argv[at + 1];
  };
  const model = read("model");
  if (!model) {
    throw new Error("Pass --model <file.onnx>");
  }
  const siteRoot = process.env.SUIKA_SITE_ROOT ?? process.cwd();
  const startReplay = read("start-replay");
  const risk = read("risk");
  return {
    model: path.resolve(model),
    out: path.resolve(read("out") ?? path.join(siteRoot, "public", "recordings", "hero.json")),
    seed: Number(read("seed") ?? 1),
    tries: Number(read("tries") ?? 1),
    maxDrops: Number(read("max-drops") ?? DEFAULT_MAX_DROPS),
    // a replay board is already part-filled, so it needs no warm-up unless asked for
    warmup: Number(read("warmup-drops") ?? (startReplay ? 0 : DEFAULT_WARMUP_DROPS)),
    startReplay: startReplay ? path.resolve(startReplay) : undefined,
    startDrop: Number(read("start-drop") ?? DEFAULT_START_DROP),
    topK: Number(read("top-k") ?? DEFAULT_TOP_K),
    ply2K: Number(read("ply2-k") ?? DEFAULT_PLY2_K),
    risk: risk === undefined ? undefined : Number(risk),
  };
}
