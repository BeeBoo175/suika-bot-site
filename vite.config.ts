import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  // the bot's files are fetched from suika.world, so a local preview must allow other origins
  preview: { cors: true },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        stats: resolve(__dirname, "stats.html"),
      },
    },
  },
});
