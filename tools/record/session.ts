import { createRequire } from "node:module";
import path from "node:path";
import { OBSERVATION_SIZE } from "@suika/overlay-advisor";

export interface InferenceSession {
  run(observation: Float32Array, batch: number): Promise<{ logits: Float32Array; values: Float32Array }>;
  dispose(): void;
}

export async function createSession(bytes: Uint8Array): Promise<InferenceSession> {
  const root = process.env.SUIKA_BOT_ROOT;
  if (!root) {
    throw new Error("SUIKA_BOT_ROOT is not set; run through tools/run-record.mjs");
  }
  const ort = createRequire(path.join(root, "package.json"))("onnxruntime-web");
  // one thread keeps the advice identical from run to run
  ort.env.wasm.numThreads = 1;
  const session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
  return {
    async run(observation, batch) {
      const tensor = new ort.Tensor("float32", observation, [batch, OBSERVATION_SIZE]);
      const outputs = await session.run({ observation: tensor });
      return { logits: outputs["logits"].data, values: outputs["value"].data };
    },
    dispose() {
      void session.release();
    },
  };
}
