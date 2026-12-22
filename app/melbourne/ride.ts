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
  return (distance: number, speed: number, gaze: number, t: number, jog = 0) => {
    // Solve each leg against a planted foot. During the other half of the
    // stride the shoe lifts, swings forward and lands flat on the platform.
    const stride = distance * pi * steps;
    const sway = Math.sin(stride) * speed;
    const reach = ((walkLength / steps) * Math.asin(sway)) / pi;
    const height = Math.sqrt((2 * segment - 0.012) ** 2 - reach ** 2);
    for (const { hip, knee, foot, side } of legs) {
      const swing = Math.max(0, side * Math.cos(stride)) * speed;
      const lift = (0.137 + 0.12 * jog) * swing * swing;
      const z = swing > 0 ? (-side * sway * walkLength) / (2 * steps) : -side * reach;
      const angle = Math.acos(Math.min(1, Math.hypot(z, height - lift) / (2 * segment)));
      hip.position.y = height + 0.059;
      hip.rotation.x = Math.atan2(-z, height - lift) + angle;
      knee.rotation.x = -2 * angle;
      foot.rotation.x = -hip.rotation.x - knee.rotation.x - lift * 1.2;
    }
    for (const { arm, side } of arms)
      arm.rotation.x = -side * (sway * (0.45 + 0.31 * jog) + 0.014 * Math.sin(2 * t));
    body.position.y = height + 0.08 + 0.004 * Math.sin(t * 3);
    body.rotation.x = -jog * 0.16;
    body.rotation.y = sway * 0.11;
    head.rotation.x = gaze * 0.47;
    head.rotation.y = 0.11 * Math.sin(t * 1.2);
    return p;
  };
}
