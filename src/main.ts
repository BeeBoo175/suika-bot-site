import { initBookmark } from "./bookmark";
import { startHero } from "./hero";
import { initMotion } from "./motion";
import { initMobileNotice } from "./mobile-notice";
import { startRestartDemo } from "./restart-demo";
import { startStill } from "./still";

/** These match the widths of .stage in stage.css and .over in how.css. */
const HERO_STAGE_WIDTH = 700;
const OVER_STAGE_WIDTH = 760;

const MOBILE_MEDIA = "(max-width: 900px)";

function fitStage(fitId: string, stageId: string, width: number): void {
  const fit = document.getElementById(fitId);
  const stage = document.getElementById(stageId);
  if (!fit || !stage) {
    throw new Error(`Missing stage ${stageId}`);
  }
  const mobile = window.matchMedia(MOBILE_MEDIA);
  const apply = () => {
    if (mobile.matches) {
      stage.style.transform = "";
      fit.style.height = "";
      return;
    }
    const scale = Math.min(fit.clientWidth / width, 1);
    stage.style.transform = `scale(${scale})`;
    fit.style.height = `${stage.offsetHeight * scale}px`;
  };
  new ResizeObserver(apply).observe(fit);
  mobile.addEventListener("change", apply);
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
initBookmark();
initMobileNotice();
