import * as T from "three";
import { type Kit, pi, randoms } from "./model";

export const walkLength = 7.69;
const steps = 10,
  segment = 0.414;

export function passenger({ group, part, box, line, label }: Kit, root: T.Group) {
  const p = group(root);
  const body = group(p, 0, 0.91, 0),
    head = group(body, 0, 0.66, 0);
  const jacket = 0x233957,
    seam = 0x697d95,
    jeans = 0x1c2638,
    hair = 0x1b1619,
    skin = 0xc8855f,
    bag = 0x3a3530;
  const legs: { hip: T.Group; knee: T.Group; foot: T.Group; side: number }[] = [],
    arms: { arm: T.Group; side: number }[] = [];
  for (const side of [-1, 1]) {
    const hip = group(p, 0.12 * side, 0.91, 0),
      knee = group(hip, 0, -segment, 0),
      foot = group(knee, 0, -segment, 0);
    legs.push({ hip, knee, foot, side });
    part(hip, "column", jeans, 0, -0.19, 0, 0.228, 0.5, 0.245);
    part(knee, "column", jeans, 0, -0.164, 0, 0.214, 0.452, 0.235);
    part(knee, "column", 0x354055, 0, -0.35, 0, 0.219, 0.044, 0.249);
    box(foot, 0xf6f4e9, 0, -0.024, -0.059, 0.187, 0.069, 0.327);
    part(foot, "ball", 0xfffdf1, 0, 0.035, -0.064, 0.19, 0.147, 0.35);
    box(foot, 0xe8e6dc, 0, 0.037, 0.032, 0.181, 0.12, 0.144);
    const arm = group(body, 0.263 * side, 0.47, 0);
    arms.push({ arm, side });
    part(arm, "ball", jacket, 0, -0.13, 0, 0.189, 0.447, 0.24);
    part(arm, "column", jacket, 0.016 * side, -0.395, -0.03, 0.157, 0.326, 0.181, 0.19);
    part(arm, "column", seam, 0.016 * side, -0.533, -0.055, 0.158, 0.036, 0.18, 0.19);
    part(arm, "ball", skin, 0.013 * side, -0.618, -0.079, 0.108, 0.19, 0.145);
    arm.rotation.z = side * 0.09;
    part(head, "ball", skin, side * 0.155, 0.115, 0, 0.062, 0.095, 0.053);
    line(body, bag, [side * 0.178, 0.58, 0.06], [side * 0.235, 0.08, 0.137], 0.057);
  }
  part(body, "column", skin, 0, 0.641, 0, 0.18, 0.18, 0.18);
  part(body, "ball", jacket, 0, 0.313, 0, 0.584, 0.625, 0.375);
  part(body, "column", jacket, 0, 0.179, 0, 0.493, 0.421, 0.335);
  part(body, "column", 0x15293c, 0, 0.563, 0, 0.36, 0.104, 0.346);
  part(body, "column", seam, 0, 0.014, 0, 0.497, 0.018, 0.35);
  part(head, "ball", skin, 0, 0.119, -0.022, 0.304, 0.362, 0.308);
  part(head, "ball", hair, 0, 0.198, 0.013, 0.36, 0.31, 0.355);
  const rng = randoms(77);
  for (let i = 0; i < 23; i++)
    part(
      head,
      "rock",
      i % 4 ? hair : 0x2b2020,
      (rng() - 0.5) * 0.224,
      0.118 + rng() * 0.166,
      0.071,
      0.139,
      0.18,
      0.181,
      rng(),
      rng(),
    );
  // Canvas rucksack, contrasting leather tabs and an AH patch.
  part(body, "ball", bag, 0, 0.318, 0.194, 0.417, 0.48, 0.261);
  box(body, bag, 0, 0.211, 0.211, 0.374, 0.306, 0.217);
  box(body, 0x1e2224, 0, 0.204, 0.327, 0.321, 0.208, 0.079);
  box(body, 0xac6942, 0, 0.255, 0.37, 0.054, 0.101, 0.014);
  box(body, 0x181718, 0, 0.078, 0.226, 0.381, 0.06, 0.211);
  for (const x of [-0.14, 0.14]) line(body, 0x9a694a, [x, 0.16, 0.368], [x, 0.25, 0.368], 0.01);
  label(body, "AH", 0, 0.411, 0.33, 0.12, 0.068, "rgb(226,204,165)", "rgb(38,35,32)");
  return (distance: number, speed: number, gaze: number, t: number) => {
    // Solve each leg against a planted foot. During the other half of the
    // stride the shoe lifts, swings forward and lands flat on the platform.
    const stride = distance * pi * steps;
    const sway = Math.sin(stride) * speed;
    const reach = ((walkLength / steps) * Math.asin(sway)) / pi;
    const height = Math.sqrt((2 * segment - 0.012) ** 2 - reach ** 2);
    for (const { hip, knee, foot, side } of legs) {
      const swing = Math.max(0, side * Math.cos(stride)) * speed;
      const lift = 0.137 * swing * swing;
      const z = swing > 0 ? (-side * sway * walkLength) / (2 * steps) : -side * reach;
      const angle = Math.acos(Math.min(1, Math.hypot(z, height - lift) / (2 * segment)));
      hip.position.y = height + 0.059;
      hip.rotation.x = Math.atan2(-z, height - lift) + angle;
      knee.rotation.x = -2 * angle;
      foot.rotation.x = -hip.rotation.x - knee.rotation.x - lift * 1.2;
    }
    for (const { arm, side } of arms) arm.rotation.x = -side * (sway * 0.45 + 0.014 * Math.sin(2 * t));
    body.position.y = height + 0.08 + 0.004 * Math.sin(t * 3);
    body.rotation.y = sway * 0.11;
    head.rotation.x = gaze * 0.47;
    head.rotation.y = 0.11 * Math.sin(t * 1.2);
    return p;
  };
}

export function vehicle({ group, part, box, label, line }: Kit, root: T.Group, rail: boolean, name: string) {
  const car = group(root),
    doors: { door: T.Group; side: number }[] = [];
  const trim = rail ? 0x2460a0 : 0x126051,
    pole = 0xffc327,
    grey = 0xe0ddd1,
    black = 0x17272b;
  box(car, 0x465158, 0, -0.072, 1.56, 16, 0.14, 3.3);
  box(car, grey, 0, 2.58, 1.56, 16, 0.16, 3.25);
  box(car, grey, 0, 1.28, 3.23, 16, 2.58, 0.1);
  box(car, pole, 0, 0.004, 0.03, 1.92, 0.012, 0.17);
  box(car, trim, 0, 2.37, 0, 16, 0.44, 0.17);
  label(car, name.toUpperCase(), 0, 2.364, 0.1, 1.81, 0.256, "rgb(16,24,30)", "rgb(255,189,73)");
  for (const side of [-1, 1]) {
    const door = group(car);
    doors.push({ door, side });
    box(door, trim, 0, 0.445, 0, 0.886, 0.89, 0.089);
    box(door, trim, 0, 2.057, 0, 0.886, 0.23, 0.089);
    box(door, black, side * 0.406, 1.13, 0, 0.08, 2.26, 0.115);
    box(door, trim, -side * 0.381, 1.12, 0, 0.13, 2.24, 0.115);
    box(door, black, 0, 0.924, 0, 0.83, 0.09, 0.11);
    box(door, black, 0, 1.936, 0, 0.83, 0.08, 0.11);
    box(door, 0xffe485, 0, 1.21, 0, 0.76, 0.032, 0.088, true);
    box(car, grey, side * 4.45, 0.45, -0.16, 7.1, 0.96, 0.18);
    box(car, trim, side * 0.944, 1.1, -0.13, 0.13, 2.2, 0.23);
    box(car, black, side * 8, 1.2, 1.6, 0.12, 2.4, 3.2);
    for (let i = 0; i < 5; i++) {
      const x = side * (1.15 + i * 1.42);
      box(car, black, x, 1.52, -0.17, 0.115, 1.37, 0.2);
      box(car, grey, x, 1.52, -0.072, 0.081, 1.37, 0.1);
      part(car, "column", pole, x, 1.25, 0.83, 0.045, 2.5, 0.045);
      const z = side === 1 ? 0.48 : 2.67;
      box(car, 0xfff5c9, x, 2.483, z, 1.23, 0.045, 0.222, true);
      for (let j = 0; j < 2; j++) {
        const sx = x + side * (0.29 + 0.63 * j);
        for (const flank of [1, -1]) {
          const sz = flank === 1 ? 0.32 : 2.82;
          box(car, black, sx, 0.239, sz, 0.47, 0.476, 0.46);
          box(car, trim, sx, 0.508, sz, 0.571, 0.134, 0.55);
          box(car, 0x31485b, sx, 0.89, sz - flank * 0.255, 0.584, 0.85, 0.137);
          box(car, trim, sx, 0.92, sz - flank * 0.183, 0.513, 0.691, 0.097);
          for (let f = 0; f < 4; f++)
            box(car, 0x6ba3a0, sx, 0.694 + f * 0.133, sz - flank * 0.132, 0.476, 0.014, 0.016);
          box(car, pole, sx, 1.364, sz - flank * 0.256, 0.46, 0.062, 0.092);
        }
        line(car, 0x393535, [sx, 2.24, 0.87], [sx, 2.06, 0.87], 0.046);
        part(car, "ring", pole, sx, 1.998, 0.87, 0.181, 0.174, 0.32, 0, pi / 2);
      }
    }
  }
  for (const z of [0.87, 2.37]) line(car, pole, [-8, 2.244, z], [8, 2.244, z], 0.047);
  for (const x of [-0.66, 0.66]) box(car, 0xfff7ce, x, 2.48, 1.55, 0.24, 0.048, 1.88, true);
  return (open: number) => {
    for (const { door, side } of doors) door.position.x = side * (0.446 + open * 0.895);
    return car;
  };
}
