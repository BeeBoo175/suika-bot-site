import { clamp } from "./observe";
import { TICKER_SPEED_PX_PER_S } from "./ticker";

const DRAG_THRESHOLD_PX = 5;
const MAX_GLIDE_RATE = 60;
const GLIDE_EASE_PER_S = 2.2;
const VELOCITY_SMOOTHING = 0.6;

/** The strip slides on a CSS animation, so scrubbing moves that animation's clock. */
export function initTickerDrag(): void {
  const chain = document.querySelector<HTMLElement>(".chain");
  const track = document.getElementById("chain");
  if (!chain || !track) {
    return;
  }

  let anim: Animation | null = null;
  let down = false;
  let dragging = false;
  let startX = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocity = 0;
  let originTime = 0;
  let glide = 0;

  const lap = (animation: Animation) => Number(animation.effect?.getComputedTiming().duration);
  const msPerPx = (animation: Animation) => lap(animation) / parseFloat(track.style.getPropertyValue("--run"));
  // the clock stays inside the second lap, so scrubbing backwards never runs off the start
  const wrapClock = (time: number, duration: number) => duration + (((time % duration) + duration) % duration);

  const startGlide = (animation: Animation) => {
    let rate = clamp(-velocity / TICKER_SPEED_PX_PER_S, -MAX_GLIDE_RATE, MAX_GLIDE_RATE);
    animation.playbackRate = rate;
    animation.play();
    let previous = performance.now();
    const step = (now: number) => {
      const elapsed = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      rate += (1 - rate) * (1 - Math.exp(-elapsed * GLIDE_EASE_PER_S));
      rate = Math.abs(rate - 1) < 0.02 ? 1 : rate;
      animation.playbackRate = rate;
      animation.currentTime = wrapClock(Number(animation.currentTime), lap(animation));
      glide = rate === 1 ? 0 : requestAnimationFrame(step);
    };
    glide = requestAnimationFrame(step);
  };

  chain.addEventListener("pointerdown", (event) => {
    anim = track.getAnimations()[0] ?? null;
    if (event.button !== 0 || !anim) {
      return;
    }
    cancelAnimationFrame(glide);
    down = true;
    startX = lastX = event.clientX;
    velocity = 0;
  });

  chain.addEventListener("pointermove", (event) => {
    if (!down || !anim) {
      return;
    }
    const now = performance.now();
    if (!dragging && Math.abs(event.clientX - startX) > DRAG_THRESHOLD_PX) {
      dragging = true;
      chain.setPointerCapture(event.pointerId);
      chain.classList.add("grabbing");
      anim.playbackRate = 1;
      anim.pause();
      originTime = Number(anim.currentTime);
      startX = lastX = event.clientX;
      lastTime = now;
    }
    if (dragging) {
      anim.currentTime = wrapClock(originTime - (event.clientX - startX) * msPerPx(anim), lap(anim));
      const seconds = Math.max(now - lastTime, 1) / 1000;
      velocity = VELOCITY_SMOOTHING * velocity + (1 - VELOCITY_SMOOTHING) * ((event.clientX - lastX) / seconds);
      lastX = event.clientX;
      lastTime = now;
    }
  });

  const release = () => {
    const wasDragging = dragging;
    down = false;
    dragging = false;
    chain.classList.remove("grabbing");
    if (wasDragging && anim) {
      startGlide(anim);
    }
  };
  chain.addEventListener("pointerup", release);
  chain.addEventListener("pointercancel", release);
}
