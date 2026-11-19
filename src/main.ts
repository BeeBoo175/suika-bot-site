import { startHero } from "./hero";
import { initMotion } from "./motion";
import { startRestartDemo } from "./restart-demo";
import { startStill } from "./still";

/** These match the widths of .stage in stage.css and .over in how.css. */
const HERO_STAGE_WIDTH = 700;
const OVER_STAGE_WIDTH = 760;

function fitStage(fitId: string, stageId: string, width: number): void {
  const fit = document.getElementById(fitId);
  const stage = document.getElementById(stageId);
  if (!fit || !stage) {
    throw new Error(`Missing stage ${stageId}`);
  }
  const apply = () => {
    const scale = Math.min(fit.clientWidth / width, 1);
    stage.style.transform = `scale(${scale})`;
    fit.style.height = `${stage.offsetHeight * scale}px`;
  };
  new ResizeObserver(apply).observe(fit);
  apply();
}

fitStage("fit", "stage", HERO_STAGE_WIDTH);
fitStage("over-fit", "over", OVER_STAGE_WIDTH);
startHero().catch((error: unknown) => {
  console.error(error);
  document.getElementById("stage")?.classList.add("ready");
});
startRestartDemo().catch((error: unknown) => console.error(error));
startStill().catch((error: unknown) => console.error(error));
initMotion();
