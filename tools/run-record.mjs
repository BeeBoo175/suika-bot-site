// Usage: npm run record -- --model <file.onnx> [--bot <repo>] [options]. See tools/record.ts.
import { build } from "esbuild";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, "..");

function flag(name) {
  const at = process.argv.indexOf(`--${name}`);
  return at === -1 ? undefined : process.argv[at + 1];
}

const bot = path.resolve(flag("bot") ?? process.env.SUIKA_BOT ?? path.join(siteRoot, "..", "suika-optimizer"));
const packages = path.join(bot, "packages");
if (!existsSync(path.join(packages, "core", "src", "index.ts"))) {
  console.error(`No bot checkout at ${bot}. Pass --bot <path> or set SUIKA_BOT.`);
  process.exit(1);
}

const outfile = path.join(siteRoot, ".record-build", "record.mjs");
await build({
  entryPoints: [path.join(here, "record.ts")],
  outfile,
  bundle: true,
  platform: "node",
  format: "esm",
  logLevel: "error",
  external: ["onnxruntime-web"],
  nodePaths: [path.join(bot, "node_modules"), path.join(packages, "sim", "node_modules")],
  alias: {
    "@suika/core": path.join(packages, "core", "src", "index.ts"),
    "@suika/engine": path.join(packages, "engine", "src", "index.ts"),
    "@suika/extractor": path.join(packages, "extractor", "src", "index.ts"),
    "@suika/sim-engine": path.join(packages, "sim", "src", "load-engine.ts"),
    "@suika/sim-replay": path.join(packages, "sim", "src", "replay-boards.ts"),
    "@suika/sim-queue": path.join(packages, "sim", "src", "fruit-queue.ts"),
    "@suika/overlay-advisor": path.join(packages, "overlay", "src", "onnx-advisor.ts"),
  },
});

process.env.SUIKA_BOT_ROOT = bot;
process.env.SUIKA_SITE_ROOT = siteRoot;
await import(pathToFileURL(outfile).href);
