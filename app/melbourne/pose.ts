import * as T from "three";

// Joints in the order used by public/melbourne/people.bin. Left has even
// indices from 6 to 13 and right follows eight later.
export const joints = 22;
const [hips, spine, chest, upper, neck, head] = [0, 1, 2, 3, 4, 5];
const [clavicle, arm, fore, hand, thigh, shin, foot, toe] = [0, 1, 2, 3, 4, 5, 6, 7];
const sides = [
  [6, -1],
  [14, 1],
];
const parents = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 0, 10, 11, 12, 3, 14, 15, 16, 0, 18, 19, 20];
const { PI, sin, cos, min, max, sqrt } = Math;
const clamp = (x: number) => max(0, min(1, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type Pose = {
  phase: number; // completed steps
  step: number; // metres per step
  pace: number; // 0 standing, 1 full stride
  run: number; // 0 walking, 1 running
  time: number;
  nod?: number; // head pitch, up is positive
  turn?: number; // head yaw
  sit?: number; // seat height, if seated
  arms?: { lift: number; out: number; bend: number; weight: number }[]; // left, right
  leap?: number;
};

const X = new T.Vector3(1, 0, 0),
  Y = new T.Vector3(0, 1, 0),
  Z = new T.Vector3(0, 0, 1);
const about = (axis: T.Vector3, a: number) => new T.Quaternion().setFromAxisAngle(axis, a);
const turned = (x: number, y: number, z: number) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, "YXZ"));

// Where a shoe is during a cycle of two steps: forward offset, lift and pitch.
function tread(cycle: number, stride: number, run: number) {
  const contact = mix(0.62, 0.34 - 0.018 * max(0, stride - 2.6), run),
    reach = contact * stride;
  if (cycle < contact) {
    const u = cycle / contact;
    const strike = mix(0.3, 0.1, run) * (1 - ease(u / 0.22)),
      peel = -mix(0.75, 1, run) * ease((u - 0.58) / 0.42) ** 1.4;
    return { ahead: reach * (0.52 - u), lift: 0, pitch: strike + peel, planted: true };
  }
  const u = (cycle - contact) / (1 - contact);
  // Leave the ground at the speed of the pavement and return to it the same way.
  const slope = (-reach * (1 - contact)) / contact,
    a = -0.48 * reach,
    b = 0.52 * reach;
  const h = u * u * (3 - 2 * u),
    ahead = a + (b - a) * h + slope * 0.6 * (u * (1 - u) ** 2 - u * u * (1 - u));
  const lift = mix(0.07 * sin(PI * u), 0.42 * sin(PI * u ** 0.8) ** 1.5, run);
  const pitch = mix(-0.75 * (1 - ease(u / 0.45)) + 0.3 * ease((u - 0.5) / 0.4), -1 * (1 - ease(u / 0.85)) + 0.1 * ease((u - 0.7) / 0.3), run);
  return { ahead, lift, pitch, planted: false };
}

// Solves one body and writes its skinning matrices, three rows to a joint.
export function solver(rest: number[]) {
  const at = Array.from({ length: joints }, (_, i) => new T.Vector3(...rest.slice(i * 3, i * 3 + 3)));
  const turns = at.map(() => new T.Quaternion()),
    spots = at.map(() => new T.Vector3());
  const place = (i: number, q: T.Quaternion) => {
    turns[i].copy(q);
    const p = parents[i];
    if (p >= 0) spots[i].copy(at[i]).sub(at[p]).applyQuaternion(turns[p]).add(spots[p]);
  };
  const L = 6,
    long = at[L + thigh].distanceTo(at[L + shin]),
    short = at[L + shin].distanceTo(at[L + foot]),
    ankle = at[L + foot].y,
    ball = at[L + toe].clone().sub(at[L + foot]);
  const size = at[head].y / 1.55;
  // The rotation that carries a rest limb and its bending plane onto a new one.
  const frame = (dir: T.Vector3, pole: T.Vector3) => {
    const y = dir.clone().normalize(),
      x = new T.Vector3().crossVectors(y, pole).normalize();
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, new T.Vector3().crossVectors(x, y)));
  };
  const legs = sides.map(([s]) => {
    const front = new T.Vector3(0, 0, -1);
    return [
      frame(at[s + shin].clone().sub(at[s + thigh]), front).invert(),
      frame(at[s + foot].clone().sub(at[s + shin]), front).invert(),
    ];
  });
  const bones = new Float32Array(joints * 12),
    m = new T.Matrix4(),
    one = new T.Vector3(1, 1, 1);

  return (p: Pose) => {
    const stride = p.phase * PI,
      { pace, run, time } = p,
      swing = -cos(stride) * pace, // left foot lands on even steps
      sway = -sin(stride) * pace,
      seat = p.sit ?? 0;
    const breath = sin(time * 1.7);
    // Pelvis: highest over a planted foot when walking, lowest there in a run.
    const beat = cos(stride * 2 + mix(0, -PI * 0.6, run));
    const legsLong = long + short + ankle;
    spots[hips].copy(at[hips]);
    if (seat) spots[hips].y = seat + 0.1 * size;
    else {
      const stand = at[hips].y - at[L + thigh].y + legsLong * 0.992;
      spots[hips].y = min(at[hips].y, stand) - pace * mix(0.03 + 0.018 * beat, 0.085 + 0.045 * beat, run) * size;
      spots[hips].x += mix(0.022, 0.008, run) * sway * size + 0.008 * (1 - pace) * sin(time * 0.6);
    }
    const lean = pace * mix(0.035, 0.17, run);
    place(hips, turned(seat ? 0.12 : -lean * 0.55, swing * mix(0.1, 0.17, run), sway * 0.045));
    const bend = (part: number, share: number) =>
      place(
        part,
        turned(
          seat ? 0.12 - 0.1 * share : -lean * mix(0.55, 1, share) + 0.006 * breath * (1 - pace),
          swing * mix(0.1, 0.17, run) * (1 - 2.1 * share),
          sway * 0.045 * (1 - 1.3 * share),
        ),
      );
    bend(spine, 0.35);
    bend(chest, 0.7);
    bend(upper, 1);
    const nod = p.nod ?? 0,
      look = p.turn ?? 0;
    place(neck, turned(-lean * 0.45 + nod * 0.4, look * 0.4 - swing * 0.03, 0));
    place(head, turned(-lean * 0.12 + nod, look, 0.012 * sin(time * 0.7)));

    sides.forEach(([s, side], n) => {
      // Legs reach for a shoe that stays where it was put down.
      place(s + thigh, turns[hips]);
      const hip = spots[s + thigh];
      const target = new T.Vector3();
      let pitch = 0;
      if (seat) target.set(hip.x + side * 0.03, ankle, hip.z - long * mix(0.92, 1, n) - 0.02 - 0.05 * n);
      else {
        const cycle = (((p.phase + n) / 2) % 1 + 1) % 1,
          f = tread(cycle, p.step * 2, run);
        pitch = f.pitch * pace;
        const heel = pitch > 0 ? new T.Vector3(0, -ankle, 0.055 * size) : new T.Vector3(0, -ankle, ball.z);
        const pivot = heel.clone().applyAxisAngle(X, pitch);
        const width = mix(at[s + thigh].x * 0.92, at[s + thigh].x * mix(0.72, 0.35, run), pace);
        target.set(
          width,
          ankle + (f.planted ? 1 : 0.55 + 0.45 * (1 - pace)) * (heel.y - pivot.y) + f.lift * pace * size,
          at[s + foot].z - f.ahead * pace + (f.planted ? heel.z - pivot.z : 0) + (1 - pace) * side * 0.025,
        );
        if (p.leap) target.y -= 0.06 * p.leap;
      }
      const reach = target.clone().sub(hip),
        far = min(reach.length(), (long + short) * 0.9985);
      const pole = new T.Vector3(side * (seat ? 0.05 : 0.08), seat ? 1 : 0, -1);
      reach.normalize();
      pole.addScaledVector(reach, -pole.dot(reach)).normalize();
      const along = (long * long + far * far - short * short) / (2 * far),
        up = sqrt(max(0, long * long - along * along));
      const knee = reach.clone().multiplyScalar(along).addScaledVector(pole, up);
      const lower = reach.clone().multiplyScalar(far).sub(knee);
      place(s + thigh, frame(knee, pole).multiply(legs[n][0]));
      place(s + shin, frame(lower, pole).multiply(legs[n][1]));
      place(s + foot, about(X, pitch));
      place(s + toe, about(X, pitch < 0 ? pitch * 0.25 : pitch));

      // Arms hang, swing against the legs and fold when he runs.
      const pump = side * cos(stride - 0.15) * pace;
      const free = {
        lift: seat ? 0.3 : pump * mix(0.36, 0.85, run) + mix(0.02, -0.12, run * pace) + 0.02 * sin(time * 1.3 + side),
        out: seat ? 0.12 : mix(0.13, 0.2, run * pace),
        bend: seat ? 0.95 : mix(0.16 + 0.12 * max(0, pump), 1.5 + 0.35 * pump, run * pace),
        weight: 0,
      };
      const held = p.arms?.[n],
        w = held?.weight ?? 0;
      const lift = held ? mix(free.lift, held.lift, w) : free.lift,
        out = held ? mix(free.out, held.out, w) : free.out,
        flex = held ? mix(free.bend, held.bend, w) : free.bend;
      const down = new T.Vector3(side * sin(out), -cos(out), 0);
      const swingArm = turns[upper].clone().multiply(about(X, lift));
      place(s + clavicle, turns[upper].clone().multiply(about(Z, side * 0.28 * clamp((lift - 1.2) / 1.6))));
      const hang = (from: number, to: number) =>
        new T.Quaternion().setFromUnitVectors(at[to].clone().sub(at[from]).normalize(), down);
      place(s + arm, swingArm.clone().multiply(hang(s + arm, s + fore)));
      const inward = about(Y, side * (seat ? 0.55 : 0.3 * run * pace));
      const elbow = swingArm.multiply(inward).multiply(about(X, flex));
      place(s + fore, elbow.clone().multiply(hang(s + fore, s + hand)));
      place(s + hand, elbow.multiply(hang(s + fore, s + hand)));
    });
    for (let i = 0; i < joints; i++) {
      const home = at[i].clone().applyQuaternion(turns[i]);
      m.compose(spots[i].clone().sub(home), turns[i], one);
      const e = m.elements;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) bones[i * 12 + r * 4 + c] = e[c * 4 + r];
    }
    return bones;
  };
}
