// Mèo Cam at the Nghinh Phong tower: the wind takes its nón lá (hatOff), it drops back on its head (hatBonk).
// The script (beats, camera, sounds) is the JSON next to this file; here: where it happens, and the hat.
import script from './meo-non-la.json';

const { hatOff, hatBonk } = script.events;
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export default {
  script,
  // On the street corner south-west of the tower, the tower behind the cat.
  place(W) {
    const [tx, tz] = W.cfg.landmarks[0].p;
    const d = Math.hypot(-22, 24), dir = [-22 / d, 24 / d], side = [-dir[1], dir[0]];
    return { x: tx + dir[0] * 19 + side[0] * 1.6, z: tz + dir[1] * 19 + side[1] * 1.6, dir };
  },
  update(t, { cast }) {
    const meo = cast.meo, hat = meo.props['non-la'].object;
    if (t >= 6.8 && t < hatOff) hat.rotation.z += Math.sin(t * 80) * 0.06; // the gust rattles it
    if (t >= hatOff && t < hatOff + 1) { // blown up and away
      const k = t - hatOff;
      hat.position.y += 3.2 * k * k + 0.6 * k;
      hat.position.x += 0.4 * k;
      hat.rotation.y += 14 * k;
      hat.rotation.z += 0.8 * k;
    } else if (t >= hatOff + 1 && t < hatBonk - 0.4) {
      hat.visible = false;
    } else if (t >= hatBonk - 0.4 && t < hatBonk) { // falls back
      const k = (t - (hatBonk - 0.4)) / 0.4;
      hat.position.y += 2.4 * (1 - k * k);
      hat.rotation.y += 6 * (1 - k);
    } else if (t >= hatBonk && t < 13.6) {
      hat.rotation.z += 0.3 * (1 - smooth((t - 12.9) / 0.7)); // lands crooked, straightens
    }
    const bonk = t >= hatBonk && t < hatBonk + 0.14 ? 1 - (t - hatBonk) / 0.14 : 0;
    meo.head.scale.set(1 + 0.12 * bonk, 1 - 0.15 * bonk, 1).multiplyScalar(meo.body.K);
    return {};
  },
};
