import { flinders, southern } from "./stations";
import * as T from "three";
import { type Kit, pi, randoms } from "./model";

const cream = 0xffe0a0,
  brick = 0xb05a33,
  dark = 0x1b343c,
  stone = 0xe2c596;

export function landscape(k: Kit, s: T.Group, index: number) {
  const { part, box, line } = k,
    rng = randoms(187 + index);
  const night = index === 4,
    dusk = index === 3,
    late = night || dusk;
  const glass = night ? 0x27324b : 0x426073;
  function post(x: number, z: number, h: number) {
    part(s, "column", dark, x, h / 2, z, 0.13, h, 0.13);
    part(s, "column", dark, x, 0.43, z, 0.3, 0.86, 0.3);
    for (const side of [-1, 1]) {
      line(s, dark, [x, h - 0.55, z], [x + 0.54 * side, h, z], 0.065);
      part(s, "ball", 0xffe5ae, x + 0.54 * side, h + 0.12, z, 0.44, 0.5, 0.44, 0, 0, 0, true);
      part(s, "cone", dark, x + 0.54 * side, h + 0.46, z, 0.49, 0.28, 0.49);
    }
  }
  function tree(x: number, z: number, h: number) {
    const colors = night
      ? [0x152442, 0x213056, 0x363655]
      : dusk
        ? [0x362d40, 0x663947, 0x974633]
        : [0x365f48, 0x729344, 0x99aa45, 0xc2b548];
    for (let i = 0; i < 7; i++) {
      const dx = (rng() - 0.5) * h * 0.65,
        dz = (rng() - 0.5) * h * 0.6;
      line(s, 0x57433c, [x, h * 0.28, z], [x + dx, h * 0.75, z + dz], 0.12);
      part(
        s,
        "rock",
        colors[i % colors.length],
        x + dx,
        h * (0.72 + rng() * 0.25),
        z + dz,
        h * 0.52,
        h * 0.55,
        h * 0.55,
        rng(),
        rng(),
      );
    }
    part(s, "column", 0x503e3a, x, 0.22 * h, z, 0.32, h * 0.46, 0.32);
  }
  function tower(x: number, z: number, w: number, h: number, n: number) {
    const facade = [0x577786, 0x435670, 0x899695, 0x9c9487, 0x657883][n % 5];
    box(s, facade, x, h / 2, z, w, h, w);
    box(s, glass, x, h + 0.45, z, w * 0.7, 0.9, w * 0.8);
    if (n % 3 === 0) part(s, "column", dark, x, h + 2, z, 0.1, 3, 0.1);
    for (let y = 0.6; y < h; y += 1.18) {
      box(s, 0x2d4659, x, y, z, w + 0.06, 0.8, w + 0.06);
      if (late)
        for (let i = 0; i < 3; i++)
          if (rng() > 0.52)
            box(
              s,
              rng() < 0.5 ? 0xffbd68 : 0xffe4b6,
              x + (i - 1) * w * 0.28,
              y,
              z + w / 2 + 0.04,
              w * 0.21,
              0.46,
              0.035,
              true,
            );
    }
    for (let i = -2; i <= 2; i++) box(s, facade, x + i * w * 0.237, h / 2, z + w / 2, 0.12, h, 0.21);
  }
  for (let i = 0; i < 32; i++) {
    const x = (i - 15.5) * 4.1;
    const gap = Math.abs(x + 10) < 11 && index !== 2;
    tower(x, -25 - rng() * 11, 3 + rng() * 5, 6 + rng() * (gap ? 5 : dusk ? 15 : 27), i);
  }
  // Buildings continue behind the camera for the return to the vehicle.
  for (let n = -9; n <= 9; n++) {
    tower(n * 6, 41 + rng() * 6, 5.2 + rng(), 6 + rng() * 14, n + 10);
    if (n % 2 === 0) tree(n * 5, 29, 5.5);
    if (n % 3 === 0) post(n * 4, 26, 4.8);
  }
  line(s, dark, [-48, 5.27, 22.6], [48, 5.27, 22.6], 0.028);
  // Paving, kerbs and parallel tracks
  box(s, late ? 0x514f65 : 0xb6aca0, 0, -0.13, 4, 135, 0.25, 95);
  for (let i = -18; i <= 18; i++) box(s, late ? 0x393749 : 0x8c857c, i * 1.9, 0, 9, 0.022, 0.012, 30);
  for (let i = 0; i < 21; i++) box(s, late ? 0x393749 : 0x8c857c, 0, 0, i * 1.2, 78, 0.012, 0.021);
  for (const z of [20.15, 20.46]) box(s, 0xe7b341, 0, 0.012, z, 76, 0.012, 0.18);
  if (index !== 1 && index !== 3) {
    box(s, late ? 0x313044 : 0x6a7073, 0, 0.013, 9, 90, 0.02, 5.8);
    for (const z of [6, 12]) {
      box(s, 0xede3c9, 0, 0.044, z, 90, 0.08, 0.25);
      box(s, 0xbab6a3, 0, 0.028, z + (z === 6 ? 0.72 : -0.72), 90, 0.009, 0.11);
    }
    for (let i = -15; i <= 15; i++) box(s, 0xffe6bc, i * 2, 0.03, 9, 1, 0.011, 0.081);
    for (let i = 0; i < 9; i++) box(s, 0xece0bd, 7 + i * 0.48, 0.031, 9, 0.24, 0.014, 5.6);
  }
  // Tram cables, stops, bollards and street furniture
  if (index !== 1 && index !== 3) {
    for (const x of [-18, -8, 12, 23]) {
      part(s, "column", dark, x, 3.7, 12.4, 0.14, 7.4, 0.14);
      line(s, dark, [x, 7.36, 12.4], [x, 6, 23], 0.026);
      line(s, dark, [x, 6.3, 12.4], [x, 5.85, 5], 0.03);
    }
    for (const z of [8, 10.2, 20]) line(s, dark, [-58, 5.9, z], [58, 5.9, z], 0.026);
  }
  if (index === 2 || index === 4)
    for (let i = -12; i < 13; i++)
      if (i !== 3 && i !== 4) {
        part(s, "column", dark, i * 2.5, 0.49, 12.5, 0.15, 0.98, 0.15);
        part(s, "column", 0xf2cf7a, i * 2.5, 0.8, 12.5, 0.157, 0.07, 0.157);
      }
  if (index > 1 && index !== 3) for (const x of [-16, -6, 11, 19]) post(x, 5, 4.4);
  if (index > 1) for (const x of [-23, -15, -10, 12, 18, 24]) tree(x, 4, 4 + rng() * 3);
  for (const x of [-5, 13]) {
    for (let i = 0; i < 5; i++) box(s, 0xb26942, x, 0.51, 14 + i * 0.115, 2.5, 0.09, 0.105);
    for (let i = 0; i < 3; i++) box(s, 0xab5a38, x, 0.69 + i * 0.14, 14, 2.5, 0.095, 0.09);
    for (const m of [-0.95, 0.95]) box(s, dark, x + m, 0.25, 14.2, 0.09, 0.5, 0.52);
  }
  if (index === 0) flinders(k, s);
  if (index === 1) southern(k, s);
  if (index === 2) collins(k, s);
  if (index === 3) mcg(k, k.group(s, 5.35));
  if (index === 4) parliament(k, s);
}

function collins({ box, part, label }: Kit, s: T.Group) {
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    const x = i * 7.3,
      h = 9 + Math.abs(i % 3) * 1.7;
    box(s, i % 2 ? stone : 0xb18064, x, h / 2, -3, 7.27, h, 8);
    for (let y = 1.8; y < h - 1; y += 2.8) {
      for (const dx of [-2.35, 0, 2.35]) {
        box(s, 0x304658, x + dx, y, 1.07, 1.52, 2.1, 0.19);
        box(s, stone, x + dx, y, 1.19, 0.085, 2.1, 0.13);
        part(s, "arch", cream, x + dx, y + 0.58, 1.24, 1.95, 1.52, 2.5);
        part(s, "column", cream, x + dx - 1.14, y, 1.24, 0.27, 2.76, 0.27);
      }
      box(s, cream, x, y + 1.35, 1.28, 7.32, 0.26, 0.79);
    }
    box(s, i % 2 ? dark : brick, x, 3.16, 1.9, 7.15, 0.4, 2.1);
  }
  for (const x of [-1.35, 1.35]) box(s, 0xffde86, x, 1.6, 0.44, 1.5, 3, 0.18);
  // Heritage green and cream tram
  const vehicle = new T.Group();
  s.add(vehicle);
  vehicle.position.x = 2.7;
  const green = 0x186047;
  box(vehicle, green, 0, 1.55, 9, 12.3, 2.54, 2.25);
  box(vehicle, cream, 0, 2.19, 9, 12.34, 1.51, 2.29);
  box(vehicle, 0x514b43, 0, 3.04, 9, 12.7, 0.23, 2.46);
  for (let i = -6; i <= 6; i++) {
    box(vehicle, 0x223c42, i * 0.93, 2.26, 10.16, 0.74, 1.02, 0.1);
    box(vehicle, 0x7caaac, i * 0.93, 2.53, 10.22, 0.68, 0.35, 0.04);
  }
  for (const x of [-4.6, 4.6]) {
    box(vehicle, dark, x, 1.64, 10.25, 1.45, 2.66, 0.115);
    for (const side of [-1, 1]) {
      box(vehicle, green, x + side * 0.34, 1.61, 10.33, 0.64, 2.48, 0.045);
      box(vehicle, 0x304757, x + side * 0.34, 2.12, 10.36, 0.51, 1.33, 0.06);
      box(vehicle, cream, x + side * 0.34, 1.41, 10.39, 0.56, 0.035, 0.05);
    }
    box(vehicle, 0x2b3035, x, 0.25, 10.34, 1.5, 0.15, 0.32);
  }
  for (const x of [-6, 6]) part(vehicle, "ball", 0xffdc94, x, 1.15, 10.28, 0.21, 0.21, 0.15, 0, 0, 0, true);
  for (const x of [-4, 4]) part(vehicle, "column", dark, x, 0.43, 9, 0.84, 2.1, 0.84, pi / 2);
  box(vehicle, cream, 0, 0.71, 10.16, 12, 0.09, 0.07);
  label(vehicle, "35    COLLINS ST", 0, 1.14, 10.22, 3.25, 0.5, "rgb(21,66,49)", "white");
  for (const a of [-1, 1]) part(vehicle, "box", dark, a * 0.55, 4.44, 9, 0.09, 3, 0.08, 0, 0, a * 0.4);
}
function mcg({ box, part, line, label }: Kit, s: T.Group) {
  const steel = 0x969cb3;
  for (const side of [-1, 1]) {
    box(s, 0x344059, side * 3.5, 1.9, 2.51, 2, 3.8, 1.1);
    box(s, 0xf5bf57, side * 2.48, 1.91, 3.08, 0.18, 3.8, 0.12, true);
  }
  box(s, 0x1d273d, 0, 4.05, 2.54, 9, 0.82, 1.15);
  label(s, "GATE 3     •     LEVEL 2", 0, 4.04, 3.14, 6.14, 0.68, "rgb(25,39,54)", "white");
  for (const side of [-1, 1]) box(s, dark, side * 2.47, 1.92, -4, 0.21, 3.91, 14);
  box(s, dark, 0, 3.94, -4, 5, 0.2, 14);
  for (const z of [1, -2, -5, -8]) box(s, 0xffedbf, 0, 3.79, z, 1.8, 0.061, 0.29, true);
  box(s, 0x090d13, 0, 2, -11, 5, 4, 0.12, true);

  for (let i = -35; i <= 35; i++) {
    if (Math.abs(i) < 3) continue;
    const r = i * 0.036,
      x = 26 * Math.sin(r),
      z = -26 + 26 * Math.cos(r);
    part(s, "box", 0x56667c, x, 4.4, z, 1, 8.8, 1, 0, r);
    for (let j = 0; j < 4; j++)
      part(s, "box", j % 2 ? 0xffc381 : 0xf9eacc, x, 1.1 + j * 2, z + 0.58, 0.8, 0.78, 0.15, 0, r, 0, true);
    part(s, "column", steel, x, 4.4, z + 0.76, 0.16, 8.86, 0.16);
    part(s, "box", 0xefede4, x, 9 + Math.sin(r * 18) * 0.24, z, 1.12, 0.36, 5.7, 0.19, r);
    if (!(i % 3)) line(s, steel, [x, 7, z + 1], [x, 9.15, z + 2.6], 0.11);
  }
  for (const x of [-16, -6, 6, 15]) {
    const z = -Math.abs(x) * 0.33;
    part(s, "column", steel, x, 7.2, z, 0.53, 14.4, 0.53);
    part(s, "box", dark, x, 14.4, z, 4, 2.28, 0.29, 0, -x * 0.028);
    for (let i = -4; i <= 4; i++)
      for (let j = -2; j <= 2; j++)
        part(
          s,
          "rock",
          0xfffcd7,
          x + i * 0.429,
          14.4 + j * 0.42,
          z + 0.22 + i * 0.429 * Math.sin(x * 0.028),
          0.34,
          0.34,
          0.17,
          0,
          0,
          0,
          true,
        );
  }
  box(s, dark, 0, 5.93, 1.32, 7, 2.5, 0.4);
  label(s, "M C G", 0, 5.93, 1.55, 6.8, 2.3, "rgb(21,48,59)", "rgb(255,246,203)");
  for (let i = 0; i < 14; i++)
    if (Math.abs(i * 3 - 19) > 4) box(s, 0x404834, i * 3 - 19, 0.26, 3.52, 2.89, 0.52, 1.8);
}
function parliament({ box, part }: Kit, s: T.Group) {
  const gold = 0xffd699;
  box(s, stone, 0, 5, -4, 42, 10.4, 7);
  for (let i = 0; i < 13; i++) box(s, 0xdbc6b4, 0, 0.09 + i * 0.15, 5.6 - i * 0.35, 22, 0.18, 0.37);
  box(s, stone, 0, 1, 0, 35, 2, 3.3);
  for (let i = -6; i <= 6; i++) {
    const x = i * 2.43;
    box(s, 0x412e2a, x, 4.46, -0.41, 1.55, 5, 0.3);
    box(s, 0xffb561, x, 5.55, -0.24, 1.21, 2.16, 0.11, true);
    for (let j = -1; j <= 1; j++) box(s, dark, x + j * 0.44, 5.55, -0.15, 0.058, 2.19, 0.05);
  }
  for (let i = -6; i < 6; i++) {
    const x = (i + 0.5) * 2.43;
    part(s, "column", gold, x, 5.7, 1.6, 0.84, 6.65, 0.84);
    for (const y of [2.2, 2.51, 8.72, 9.04]) box(s, stone, x, y, 1.6, 1.31, 0.32, 1.34);
    for (let j = -2; j <= 2; j++)
      part(
        s,
        "column",
        0xffe5a4,
        x + Math.sin(j * 0.64) * 0.43,
        5.6,
        1.61 + Math.cos(j * 0.64) * 0.43,
        0.075,
        6.02,
        0.075,
      );
  }
  for (const [y, d] of [
    [9.4, 0.48],
    [9.96, 0.66],
    [10.5, 0.37],
    [10.89, 0.22],
    [11.83, 0.2],
  ])
    box(s, stone, 0, y, 0, 32 + d * 2, d, 6 + d);
  for (let i = -31; i <= 31; i++) part(s, "column", gold, i * 0.51, 11.39, 2.81, 0.22, 0.83, 0.22);
}
