import { required } from "./dom";
import { ALL_FRUITS } from "./fruits";
import { JarView } from "./jar-view";
import { dangerColor, ease, firstMergeFrame, frameAt, pileLevel } from "./playback";
import { type FruitRow, HERO_RECORDING_URL, type RecordedDrop, boardBefore, loadRecording } from "./recording";

const ADVICE_DELAY_MS = 550;
const SLIDE_MS = 650;
const HOLD_MS = 450;
const END_PAUSE_MS = 1200;
const FADE_MS = 450;
const MAX_FRAME_MS = 50;

const AUTOPLAY_ON = { text: "Autoplay: ON (click to stop)", color: "#e0a030" };
const AUTOPLAY_OFF = { text: "Autoplay: OFF (click to start)", color: "#1f9d55" };
const RESTART_ON = { text: "Auto-restart: ON", color: "#e0a030" };
const RESTART_OFF = { text: "Auto-restart: OFF", color: "#4a5a52" };

export async function startHero(): Promise<void> {
  const recording = await loadRecording(HERO_RECORDING_URL);
  const { world } = recording;
  const stage = required<HTMLElement>("#stage");
  const view = new JarView(required<HTMLElement>("#hero-jar"), world);
  const panelText = required<HTMLElement>("#ovl-text");
  const meterFill = required<HTMLElement>(".meter i");
  const scorePill = required<HTMLElement>("#score-pill");
  const nextImg = required<HTMLImageElement>("#next-img");
  const autoplayButton = required<HTMLButtonElement>("#autoplay");
  const restartButton = required<HTMLButtonElement>("#restart");

  let autoplay = true;
  let autoRestart = true;
  let visible = true;
  let score = 0;
  let held = recording.drops[0]?.held ?? 0;
  let next = recording.drops[0]?.next ?? 0;
  let status: string | null = null;
  let adviceAcross: number | null = null;
  let board: readonly FruitRow[] = [];
  let level = 0;

  const paintToggle = (button: HTMLButtonElement, state: { text: string; color: string }) => {
    button.textContent = state.text;
    button.style.background = state.color;
  };
  paintToggle(autoplayButton, AUTOPLAY_ON);
  paintToggle(restartButton, RESTART_ON);
  autoplayButton.addEventListener("click", () => {
    autoplay = !autoplay;
    paintToggle(autoplayButton, autoplay ? AUTOPLAY_ON : AUTOPLAY_OFF);
  });
  restartButton.addEventListener("click", () => {
    autoRestart = !autoRestart;
    paintToggle(restartButton, autoRestart ? RESTART_ON : RESTART_OFF);
  });
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  }).observe(stage);

  let panelKey = "";
  let nextShown = -1;
  function renderPanel(): void {
    const lines = [
      `Score      ${score}`,
      `Held       ${ALL_FRUITS[held].name}, next ${ALL_FRUITS[next].name}`,
      `On board   ${board.length} fruit`,
    ];
    if (adviceAcross !== null) {
      lines.push(`Advice     drop at ${adviceAcross}% across`);
    }
    const key = `${status}|${lines.join("|")}`;
    if (key !== panelKey) {
      panelKey = key;
      const rows = lines.map((line) => {
        const row = document.createElement("div");
        row.textContent = line;
        return row;
      });
      if (status) {
        const row = document.createElement("div");
        row.className = "status";
        row.textContent = status;
        rows.unshift(row);
      }
      panelText.replaceChildren(...rows);
      scorePill.textContent = String(score);
    }
    meterFill.style.width = `${Math.max(level * 100, 2)}%`;
    meterFill.style.background = dangerColor(level);
    if (next !== nextShown) {
      nextShown = next;
      nextImg.src = `/fruit/${ALL_FRUITS[next].id}.png`;
    }
  }

  let lastFrame = performance.now();
  function tick(): Promise<number> {
    return new Promise((resolve) =>
      requestAnimationFrame((now) => {
        const elapsed = visible ? Math.min(now - lastFrame, MAX_FRAME_MS) : 0;
        lastFrame = now;
        resolve(elapsed);
      }),
    );
  }

  async function pause(ms: number, whileDoing?: (progress: number) => void): Promise<void> {
    let elapsed = 0;
    while (elapsed < ms) {
      elapsed += await tick();
      whileDoing?.(Math.min(elapsed / ms, 1));
      renderPanel();
    }
  }

  async function holdWhile(condition: () => boolean): Promise<void> {
    while (!condition()) {
      await tick();
      renderPanel();
    }
  }

  async function playDrop(drop: RecordedDrop, index: number): Promise<void> {
    board = boardBefore(recording, index);
    held = drop.held;
    next = drop.next;
    status = "Waiting for advice on this board.";
    adviceAcross = null;
    view.hideMarks();
    view.setRows(board, false);
    const startX = index === 0 ? (world.left + world.right) / 2 : (recording.drops[index - 1]?.advice.x ?? 0);
    view.setHeld(held, startX);
    await pause(ADVICE_DELAY_MS);

    status = null;
    adviceAcross = drop.advice.across;
    view.showAdvice(drop);
    await pause(SLIDE_MS, (t) => view.setHeld(held, startX + (drop.advice.x - startX) * ease(t)));
    await holdWhile(() => autoplay);
    await pause(HOLD_MS);

    view.hideMarks();
    view.setHeld(null, 0);
    const mergeFrame = firstMergeFrame(drop);
    const total = (drop.frames.length - 1) * recording.stepMs;
    let elapsed = 0;
    while (elapsed < total) {
      elapsed += await tick();
      const { rows, index: frame } = frameAt(drop, recording.stepMs, Math.min(elapsed, total));
      view.setRows(rows, frame > 0);
      board = rows;
      score = frame >= mergeFrame ? drop.scoreAfter : drop.scoreBefore;
      renderPanel();
    }
    const finalRows = drop.frames.at(-1) ?? [];
    view.setRows(finalRows, false);
    board = finalRows;
    score = drop.scoreAfter;
    level = pileLevel(finalRows, world);
    renderPanel();
  }

  const jarMount = required<HTMLElement>("#hero-jar");
  for (let round = 0; ; round += 1) {
    if (round > 0) {
      jarMount.style.opacity = "0";
      await pause(FADE_MS);
    }
    score = recording.drops[0]?.scoreBefore ?? 0;
    level = pileLevel(recording.start, world);
    board = recording.start;
    view.setRows(board, false);
    jarMount.style.opacity = "1";
    renderPanel();
    stage.classList.add("ready");
    for (const [index, drop] of recording.drops.entries()) {
      await playDrop(drop, index);
    }
    status = recording.over ? "Game over. Start a new game to continue." : null;
    adviceAcross = null;
    view.setHeld(null, 0);
    renderPanel();
    await pause(END_PAUSE_MS);
    await holdWhile(() => autoRestart);
    status = null;
  }
}
