/** A long gap, such as a background tab, is treated as one ordinary frame. */
const MAX_FRAME_MS = 50;

export interface Clock {
  tick(): Promise<number>;
  pause(ms: number, each?: (progress: number, frameMs: number) => void): Promise<void>;
}

/** A frame clock that stands still while `target` is off screen, so a demo only runs when it is seen. */
export function createClock(target: Element): Clock {
  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  }).observe(target);

  let lastFrame = performance.now();
  const tick = () =>
    new Promise<number>((resolve) =>
      requestAnimationFrame((now) => {
        const elapsed = visible ? Math.min(now - lastFrame, MAX_FRAME_MS) : 0;
        lastFrame = now;
        resolve(elapsed);
      }),
    );

  const pause = async (ms: number, each?: (progress: number, frameMs: number) => void) => {
    let elapsed = 0;
    while (elapsed < ms) {
      const frameMs = await tick();
      elapsed += frameMs;
      each?.(Math.min(elapsed / ms, 1), frameMs);
    }
  };

  return { tick, pause };
}
