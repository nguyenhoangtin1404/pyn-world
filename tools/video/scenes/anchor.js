// A scene set by name: `place(W)` looks `script.anchor` up in world.anchors (features/props.js), so moving a set in its world
// moves the scene with it. `ry` of an anchor is the way the cast faces: towards the camera.
export function atAnchor(script) {
  return {
    script,
    place(W) {
      const a = W.anchors[script.anchor];
      if (!a) throw new Error(`${script.id}: world "${W.cfg.id}" không có chỗ "${script.anchor}" (world.anchors: ${Object.keys(W.anchors).join(', ')})`);
      return { x: a.x, z: a.z, dir: [Math.sin(a.ry), Math.cos(a.ry)] };
    },
  };
}
