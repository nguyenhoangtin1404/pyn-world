// @ts-check
// Character presets: a script's cast entry { "id": "ong", "preset": "ong-meo", … } takes everything from
// the preset (characters/cats.js) and overrides what it gives itself (look and outfit field by field).
// Used by stage.js (picture) and make.mjs (it writes the resolved scene for audio/mix.py and post.py).
import { CATS } from './cats.js';

export const CHARACTERS = { ...CATS };

/** @param {Record<string, any>} c a cast entry @returns {Record<string, any>} */
export function castMember(c) {
  if (!c.preset) return c;
  if (!Object.hasOwn(CHARACTERS, c.preset)) {
    throw new Error(`cast ${c.id}: unknown preset "${c.preset}" (tools/video/characters/: ${Object.keys(CHARACTERS).join(', ')})`);
  }
  const p = CHARACTERS[c.preset];
  return { ...p, ...c, look: { ...p.look, ...c.look }, outfit: { ...p.outfit, ...c.outfit } };
}

/** The script with every cast entry resolved. @param {Record<string, any>} script */
export const resolveCast = (script) => ({ ...script, cast: script.cast.map(castMember) });
