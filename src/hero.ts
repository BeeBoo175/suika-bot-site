import { required } from "./dom";
import { JarView } from "./jar-view";
import { HERO_RECORDING_URL, loadRecording } from "./recording";

export async function startHero(): Promise<void> {
  const recording = await loadRecording(HERO_RECORDING_URL);
  const view = new JarView(required<HTMLElement>("#hero-jar"), recording.world);
  view.setRows(recording.start, false);
}
