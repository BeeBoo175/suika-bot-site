import { createClock } from "./clock";
import { required } from "./dom";
import { JarView } from "./jar-view";
import { REDUCED } from "./motion/observe";
import { dangerColor, pileLevel } from "./playback";
import { type FruitRow, loadRecording } from "./recording";

const RECORDING_URL = "/recordings/game-over.json";
const FALL_MS = 420;
const STAGGER_MS = 170;
const FINAL_FALL_MS = 560;
const DANGER_MS = 1400;
const OVER_HOLD_MS = 1700;
const PRESS_MS = 320;
const CLEAR_STAGGER_MS = 55;
const RESET_PAUSE_MS = 800;
const CLICK_ID = 1000;
const GAME_OVER_STATUS = "Game over. Start a new game to continue.";

/** Recorded just under the danger line. The orange rests on the persimmon at x=275, a different type, so the two would not merge in the real game. */
const LAST_FRUIT: FruitRow = [CLICK_ID, 3, 275, 186, 0];

interface Falling {
  readonly row: FruitRow;
  readonly startedAt: number;
  readonly duration: number;
}

export async function startRestartDemo(): Promise<void> {
  const recording = await loadRecording(RECORDING_URL);
  const { world } = recording;
  const stage = required<HTMLElement>("#over");
  const view = new JarView(required<HTMLElement>("#over-jar"), world);
  const scoreEl = required<HTMLElement>("#over-score");
  const panelText = required<HTMLElement>("#over-text");
  const meterFill = required<HTMLElement>("#over-meter");
  const newGame = required<HTMLElement>("#over-new");
  const restartButton = required<HTMLElement>("#over-restart");

  const line = document.createElement("div");
  line.className = "danger-line";
  line.style.top = `${world.dangerY}px`;
  required<HTMLElement>(".world", stage).append(line);

  const finalScore = Number(recording.meta["scoreOffset"]) || 0;
  const board = [...recording.start].sort((a, b) => b[3] - a[3]);
  const falling: Falling[] = [];
  let now = 0;
  let score = 0;
  let status: string | null = null;
  let panelKey = "";

  const draw = () => {
    const rows = falling
      .filter((fruit) => fruit.startedAt <= now)
      .map(({ row, startedAt, duration }): FruitRow => {
        const progress = Math.min((now - startedAt) / duration, 1);
        return [row[0], row[1], row[2], world.spawnY + (row[3] - world.spawnY) * progress * progress, row[4]];
      });
    const landed = falling.filter((fruit) => now >= fruit.startedAt + fruit.duration).length;
    score = Math.round((finalScore * landed) / Math.max(board.length + 1, 1));
    const level = pileLevel(rows, world);
    meterFill.style.width = `${Math.max(level * 100, 2)}%`;
    meterFill.style.background = dangerColor(level);
    view.setRows(rows, false);
    renderPanel(rows.length);
  };

  function renderPanel(count: number): void {
    const lines = [`Score      ${score}`, `On board   ${count} fruit`];
    const key = `${status}|${lines.join("|")}`;
    if (key === panelKey) {
      return;
    }
    panelKey = key;
    const rows = lines.map((text) => {
      const row = document.createElement("div");
      row.textContent = text;
      return row;
    });
    if (status) {
      const row = document.createElement("div");
      row.className = "status";
      row.textContent = status;
      rows.unshift(row);
    }
    panelText.replaceChildren(...rows);
    scoreEl.textContent = String(score);
  }

  if (REDUCED) {
    falling.push(...board.map((row) => ({ row, startedAt: 0, duration: 1 })), { row: LAST_FRUIT, startedAt: 0, duration: 1 });
    now = 1;
    status = GAME_OVER_STATUS;
    stage.classList.add("dying", "ended");
    draw();
    return;
  }

  const clock = createClock(stage);
  const wait = (ms: number) =>
    clock.pause(ms, (_progress, frameMs) => {
      now += frameMs;
      draw();
    });

  for (;;) {
    falling.length = 0;
    status = null;
    board.forEach((row, index) => falling.push({ row, startedAt: now + index * STAGGER_MS, duration: FALL_MS }));
    await wait(board.length * STAGGER_MS + FALL_MS);

    falling.push({ row: LAST_FRUIT, startedAt: now, duration: FINAL_FALL_MS });
    await wait(FINAL_FALL_MS);
    stage.classList.add("dying");
    await wait(DANGER_MS);

    stage.classList.add("ended");
    status = GAME_OVER_STATUS;
    await wait(OVER_HOLD_MS);

    newGame.animate([{ translate: "0 0" }, { translate: "0 5px" }, { translate: "0 0" }], { duration: PRESS_MS });
    restartButton.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.5)" }, { filter: "brightness(1)" }], {
      duration: PRESS_MS * 2,
    });
    await wait(PRESS_MS);
    stage.classList.remove("dying", "ended");
    status = null;

    while (falling.length > 0) {
      falling.pop();
      await wait(CLEAR_STAGGER_MS);
    }
    await wait(RESET_PAUSE_MS);
  }
}
