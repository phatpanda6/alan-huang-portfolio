import * as T from "three";
import { type Kit, pi, randoms } from "./model";

const segment = 0.414;
export type Gait = {
  phase: number; // completed steps
  step: number; // metres per step
  pace: number; // 0 standing, 1 full stride
  jog: number;
  gaze: number; // -1 down at a game, 1 up at a dome
  time: number;
  hold: number; // 1 while holding a handrail on board
};

export function passenger({ group, part, box, line, label }: Kit, root: T.Object3D) {
  const p = group(root);
  const body = group(p, 0, 0.91, 0),
    head = group(body, 0, 0.665, 0);
  const jacket = 0x263c58,
    seam = 0x5d7188,
    jeans = 0x232c3d,
    hair = 0x17130f,
    skin = 0xc98d68,
    bag = 0x3b3630;
  const legs: { hip: T.Group; knee: T.Group; foot: T.Group; side: number }[] = [],
    arms: { arm: T.Group; elbow: T.Group; side: number }[] = [];
  for (const side of [-1, 1]) {
    const hip = group(p, 0.098 * side, 0.91, 0),
      knee = group(hip, 0, -segment, 0),
      foot = group(knee, 0, -segment, 0);
    legs.push({ hip, knee, foot, side });
    part(hip, "pill", jeans, 0, -0.18, 0, 0.196, 0.56, 0.212);
    part(knee, "pill", jeans, 0, -0.155, 0.008, 0.166, 0.48, 0.18);
    part(knee, "column", 0x2d3749, 0, -0.345, 0, 0.166, 0.04, 0.186);
    box(foot, 0xf3f1e8, 0, -0.027, -0.055, 0.1, 0.034, 0.255);
    part(foot, "pill", 0xf6f4ec, 0, 0.004, -0.055, 0.112, 0.3, 0.1, pi / 2);
    part(foot, "ball", 0xe9e6dc, 0, 0.032, 0.02, 0.112, 0.12, 0.17);
    for (let i = 0; i < 3; i++) box(foot, 0xb9b8b4, 0, 0.057 - i * 0.008, -0.045 - i * 0.034, 0.058, 0.008, 0.012);
    const arm = group(body, 0.216 * side, 0.475, 0.004),
      elbow = group(arm, 0.012 * side, -0.275, 0);
    arms.push({ arm, elbow, side });
    part(arm, "ball", jacket, 0, -0.012, 0, 0.17, 0.17, 0.18);
    part(arm, "pill", jacket, 0.006 * side, -0.135, 0, 0.136, 0.39, 0.146);
    part(elbow, "pill", jacket, 0, -0.105, 0, 0.116, 0.3, 0.124);
    part(elbow, "column", seam, 0, -0.226, 0, 0.114, 0.036, 0.122);
    part(elbow, "pill", skin, 0, -0.29, -0.004, 0.07, 0.15, 0.088);
    part(elbow, "pill", skin, -0.026 * side, -0.29, -0.042, 0.027, 0.085, 0.03, 0.4);
    // Ear, eyebrow and eye.
    part(head, "ball", skin, side * 0.108, 0.106, 0.01, 0.032, 0.07, 0.044);
    part(head, "ball", 0xf5efe8, side * 0.042, 0.117, -0.1, 0.034, 0.018, 0.014);
    part(head, "ball", 0x21150f, side * 0.041, 0.117, -0.106, 0.015, 0.016, 0.009);
    part(head, "pill", hair, side * 0.043, 0.144, -0.105, 0.01, 0.046, 0.014, 0, 0, pi / 2 - side * 0.1);
    line(body, bag, [side * 0.145, 0.53, -0.105], [side * 0.15, 0.17, -0.125], 0.04);
    line(body, bag, [side * 0.135, 0.545, 0.085], [side * 0.145, 0.53, -0.105], 0.042);
  }
  part(body, "column", skin, 0, 0.6, 0.004, 0.108, 0.18, 0.112);
  part(body, "torso", jacket, 0, 0.27, 0, 0.44, 0.6, 0.275);
  part(body, "loop", 0x1a2b40, 0, 0.553, 0, 0.17, 0.165, 0.34, pi / 2);
  part(body, "column", seam, 0, -0.012, 0, 0.36, 0.03, 0.228);
  box(body, seam, 0, 0.25, -0.129, 0.009, 0.5, 0.012);
  // Skull, jaw, nose and mouth.
  part(head, "ball", skin, 0, 0.128, -0.004, 0.212, 0.25, 0.23);
  part(head, "ball", skin, 0, 0.066, -0.028, 0.158, 0.16, 0.168);
  part(head, "pill", 0xc08460, 0, 0.09, -0.114, 0.025, 0.054, 0.03, -0.22);
  part(head, "pill", 0x9c5748, 0, 0.044, -0.107, 0.011, 0.05, 0.013, 0, 0, pi / 2);
  part(head, "ball", hair, 0, 0.17, 0.022, 0.236, 0.206, 0.232);
  part(head, "ball", hair, 0, 0.098, 0.062, 0.196, 0.18, 0.13);
  const rng = randoms(77);
  for (let i = 0; i < 46; i++) {
    const a = rng() * 2 * pi,
      up = 0.15 + rng() * 0.85,
      out = Math.sqrt(1 - up * up);
    if (Math.sin(a) < -0.45 && up < 0.62) continue;
    part(
      head,
      "pill",
      i % 4 ? hair : 0x2a211b,
      0.108 * out * Math.cos(a),
      0.175 + 0.1 * up,
      0.02 + 0.108 * out * Math.sin(a),
      0.042,
      0.1,
      0.05,
      rng() * 1.6 + 0.6,
      a,
      rng(),
    );
  }
  // Canvas rucksack, contrasting leather tabs and an AH patch.
  part(body, "pill", bag, 0, 0.3, 0.19, 0.31, 0.5, 0.19);
  box(body, bag, 0, 0.21, 0.19, 0.3, 0.27, 0.17);
  part(body, "pill", 0x2c2925, 0, 0.17, 0.275, 0.24, 0.21, 0.075);
  box(body, 0x9a6544, 0, 0.255, 0.31, 0.04, 0.07, 0.01);
  for (const x of [-0.1, 0.1]) line(body, 0x8a6048, [x, 0.12, 0.304], [x, 0.25, 0.298], 0.008);
  label(body, "AH", 0, 0.385, 0.2875, 0.085, 0.045, "rgb(214,193,155)", "rgb(38,35,32)");

  return ({ phase, step, pace, jog, gaze, time, hold }: Gait) => {
    // Solve each leg against a planted foot. During the other half of the
    // stride the shoe lifts, swings forward and lands flat.
    const stride = phase * pi;
    const sway = Math.sin(stride) * pace;
    const reach = Math.min(0.46, step / pi) * Math.asin(sway);
    const height = Math.sqrt((2 * segment - 0.012) ** 2 - Math.min(0.5, Math.abs(reach)) ** 2);
    for (const { hip, knee, foot, side } of legs) {
      const swing = Math.max(0, side * Math.cos(stride)) * pace;
      const lift = (0.12 + 0.16 * jog) * swing * swing;
      const z = swing > 0 ? (-side * sway * Math.min(1.36, step)) / 2 : -side * reach;
      const angle = Math.acos(Math.min(1, Math.hypot(z, height - lift) / (2 * segment)));
      hip.position.y = height + 0.045;
      hip.rotation.x = Math.atan2(-z, height - lift) + angle;
      knee.rotation.x = -2 * angle;
      foot.rotation.x = -hip.rotation.x - knee.rotation.x - lift * 1.2;
    }
    for (const { arm, elbow, side } of arms) {
      const held = side === 1 ? hold : 0;
      arm.rotation.x = (1 - held) * -side * (sway * (0.42 + 0.35 * jog) + 0.014 * Math.sin(2 * time)) + held * 1.25;
      arm.rotation.z = side * (0.09 + held * 0.42);
      elbow.rotation.x = (1 - held) * (0.16 + 0.12 * pace + 1.15 * jog) + held * 0.85;
    }
    body.position.y = height + 0.062 + 0.004 * Math.sin(time * 2) + 0.05 * jog * Math.abs(Math.cos(stride));
    body.rotation.x = -jog * 0.15;
    body.rotation.y = sway * 0.09;
    body.rotation.z = Math.cos(stride) * 0.018 * pace;
    head.rotation.x = gaze * 0.36;
    head.rotation.y = 0.09 * Math.sin(time * 0.9);
    return p;
  };
}
