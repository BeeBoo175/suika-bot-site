import "./style.css";
import { startHero } from "./hero";
import { initMotion } from "./motion";
import { startStill } from "./still";

const STAGE_WIDTH = 700;

function fitStage(): void {
  const fit = document.getElementById("fit");
  const stage = document.getElementById("stage");
  if (!fit || !stage) {
    throw new Error("Missing hero stage");
  }
  const apply = () => {
    const scale = Math.min(fit.clientWidth / STAGE_WIDTH, 1);
    stage.style.transform = `scale(${scale})`;
    fit.style.height = `${stage.offsetHeight * scale}px`;
  };
  new ResizeObserver(apply).observe(fit);
  apply();
}

fitStage();
startHero().catch((error: unknown) => console.error(error));
startStill().catch((error: unknown) => console.error(error));
initMotion();
