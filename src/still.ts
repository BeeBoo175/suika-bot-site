import { required } from "./dom";
import { JarView } from "./jar-view";
import { HERO_RECORDING_URL, boardBefore, loadRecording } from "./recording";

export async function startStill(): Promise<void> {
  const recording = await loadRecording(HERO_RECORDING_URL);
  const mount = required<HTMLElement>("#still-jar");
  const view = new JarView(mount, recording.world);
  let pick = 0;
  let pickCount = -1;
  for (const [index, drop] of recording.drops.entries()) {
    const count = boardBefore(recording, index).length;
    if (drop.advice.endsInMerge && count > pickCount) {
      pick = index;
      pickCount = count;
    }
  }
  const drop = recording.drops[pick];
  if (!drop) {
    throw new Error("The recording has no drops");
  }
  view.setRows(boardBefore(recording, pick), false);
  view.setHeld(drop.held, drop.advice.x);
  view.showAdvice(drop);
}
