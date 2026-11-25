import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BOT_DIST = resolve(SITE_ROOT, process.argv[2] ?? "../suika-bot/packages/bundle/dist");
const OUT_DIR = resolve(SITE_ROOT, "public/bot");
const FILES = ["bookmarklet.js", "model.onnx"];

mkdirSync(OUT_DIR, { recursive: true });
for (const file of FILES) {
  const source = resolve(BOT_DIST, file);
  // fail loudly so a deploy never ships without the model
  if (!existsSync(source)) {
    throw new Error(`${source} is missing; build the bot's bundle package first`);
  }
  copyFileSync(source, resolve(OUT_DIR, file));
  console.log(`copied ${file}`);
}
