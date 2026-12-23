import * as T from "three";
import type { Kit } from "./model";
import { batch, outfit } from "./people";
import { joints, solver } from "./pose";

export type Gait = {
  phase: number; // completed steps
  step: number; // metres per step
  pace: number; // 0 standing, 1 full stride
  run: number; // 0 walking, 1 running
  gaze: number; // -1 down at a game, 1 up at a dome
  time: number;
  hold: number; // 1 while holding a handrail on board
};

// The main character: one figure in full detail, posed afresh every frame.
export function passenger({ group, crowd }: Kit, root: T.Object3D) {
  const p = group(root),
    { hero, own } = crowd.cast;
  const pose = solver(hero.joints),
    bones = new Float32Array(joints * 12);
  const film = new T.DataTexture(bones, joints * 3, 1, T.RGBAFormat, T.FloatType);
  const wear = outfit(own, { poses: { value: film }, clock: { value: 0 } });
  batch(p, hero.shapes[0], wear, [
    { matrix: new T.Matrix4(), clip: [0, 0, 0, 0], route: [0, 0, 0], tint: new T.Color(1, 1, 1) },
  ]);
  const free = { lift: 0, out: 0, bend: 0, weight: 0 };
  function move({ gaze, hold, ...gait }: Gait) {
    bones.set(
      pose({
        ...gait,
        nod: gaze * 0.36,
        turn: 0.1 * Math.sin(gait.time * 0.9) * (1 - gait.pace),
        arms: [free, { lift: 1.72, out: 0.24, bend: 0.72, weight: hold }],
      }),
    );
    film.needsUpdate = true;
    return p;
  }
  function dispose() {
    for (const m of [wear.cloth, wear.shade, film]) m.dispose();
  }
  return { move, dispose };
}
