import type { Visual } from '../game/profile.ts';

let pollen = true;

/** Applies the Visual tab's settings to the whole page; the card styles read the class, and the map and fights ask `pollenShown`. */
export function configureVisual(settings: Visual) {
  document.documentElement.classList.toggle('plain-frames', settings.plainFrames);
  pollen = !settings.noPollen;
}

/** Whether pollen may fall over the map and the battlefield: not when turned off in Options, nor when the system asks for reduced motion. */
export function pollenShown(): boolean {
  return pollen && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
