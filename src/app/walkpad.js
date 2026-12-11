// @ts-check
import { onLangChange, t } from './i18n.js';
import { stickVector } from './stick.js';

/** @typedef {import('../types').WalkInput} WalkInput */

const RADIUS = 60; // px: half the base's 120 px

/**
 * The virtual stick of the stroll on a phone: a round base with a knob, bottom left. Pushing the knob sets
 * `vector` (read by app/walk.js each frame); letting go, or the system taking the touch, zeroes it.
 * Shown only while strolling AND on a touch screen (coarse pointer).
 * @returns {{ el: HTMLElement, vector: WalkInput, show(on: boolean): void }}
 */
export function createWalkPad() {
  /** @type {WalkInput} */
  const vector = { x: 0, z: 0, run: false };
  const el = document.createElement('div');
  el.id = 'walk-stick';
  el.setAttribute('role', 'application');
  el.setAttribute('aria-label', t('walk.stick'));
  el.hidden = true;
  onLangChange(() => el.setAttribute('aria-label', t('walk.stick'))); // (a language change does not reload the page)
  const knob = document.createElement('div');
  knob.className = 'knob';
  el.append(knob);
  document.body.append(el);

  /** @type {number | null} */
  let id = null;
  const release = () => {
    id = null;
    vector.x = 0;
    vector.z = 0;
    vector.run = false;
    knob.style.transform = '';
  };
  /** @param {PointerEvent} e */
  const drag = (e) => {
    const r = el.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) { dx *= RADIUS / len; dy *= RADIUS / len; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    Object.assign(vector, stickVector(dx, dy, RADIUS));
  };

  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); // (the rig would turn the view)
    e.preventDefault();
    if (id !== null) return;
    id = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ }
    drag(e);
  });
  el.addEventListener('pointermove', (e) => {
    e.stopPropagation();
    if (e.pointerId === id) drag(e);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    el.addEventListener(type, (e) => {
      e.stopPropagation();
      if (/** @type {PointerEvent} */ (e).pointerId === id) release();
    });
  }

  const coarse = matchMedia('(pointer: coarse)');
  return {
    el,
    vector,
    show(on) {
      el.hidden = !(on && coarse.matches);
      if (el.hidden) release();
    },
  };
}
