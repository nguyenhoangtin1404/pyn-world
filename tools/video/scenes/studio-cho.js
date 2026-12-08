// Mèo Cam and Chó Vàng at the market row of the studio world (src/worlds/studio.js): the set is found by its
// name in world.anchors, so moving the market in the world moves the scene with it.
import script from './studio-cho.json';

export default {
  script,
  place(W) {
    const a = W.anchors[script.anchor];
    if (!a) throw new Error(`studio-cho: world "${W.cfg.id}" không có chỗ "${script.anchor}" (world.anchors)`);
    return { x: a.x, z: a.z, dir: [Math.sin(a.ry), Math.cos(a.ry)] }; // ry: the way the cast faces, towards the camera
  },
};
