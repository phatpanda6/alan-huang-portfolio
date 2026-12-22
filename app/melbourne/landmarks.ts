import * as T from "three";
import { type Kit, pi, randoms } from "./model";

const cream = 0xffe0a0,
  ochre = 0xe5a445,
  brick = 0xb05a33,
  copper = 0x3d897b,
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
  // Paving, kerbs and parallel tracks
  box(s, late ? 0x514f65 : 0xb6aca0, 0, -0.13, 4, 135, 0.25, 95);
  for (let i = -18; i <= 18; i++) box(s, late ? 0x393749 : 0x8c857c, i * 1.9, 0, 9, 0.022, 0.012, 30);
  for (let i = 0; i < 21; i++) box(s, late ? 0x393749 : 0x8c857c, 0, 0, i * 1.2, 78, 0.012, 0.021);
  for (const z of [20.15, 20.46]) box(s, 0xe7b341, 0, 0.012, z, 76, 0.012, 0.18);
  if (index !== 1) {
    box(s, late ? 0x313044 : 0x6a7073, 0, 0.013, 9, 90, 0.02, 5.8);
    for (const z of [6, 12]) {
      box(s, 0xede3c9, 0, 0.044, z, 90, 0.08, 0.25);
      box(s, 0xbab6a3, 0, 0.028, z + (z === 6 ? 0.72 : -0.72), 90, 0.009, 0.11);
    }
    for (let i = -15; i <= 15; i++) box(s, 0xffe6bc, i * 2, 0.03, 9, 1, 0.011, 0.081);
    for (let i = 0; i < 9; i++) box(s, 0xece0bd, 7 + i * 0.48, 0.031, 9, 0.24, 0.014, 5.6);
  }
  // Tram cables, stops, bollards and street furniture
  if (index !== 1) {
    for (const x of [-18, -8, 12, 23]) {
      part(s, "column", dark, x, 3.7, 12.4, 0.14, 7.4, 0.14);
      line(s, dark, [x, 7.36, 12.4], [x, 6, 23], 0.026);
      line(s, dark, [x, 6.3, 12.4], [x, 5.85, 5], 0.03);
    }
    for (const z of [8, 10.2, 20]) line(s, dark, [-58, 5.9, z], [58, 5.9, z], 0.026);
  }
  if (index !== 1)
    for (let i = -12; i < 13; i++)
      if (i !== 3 && i !== 4) {
        part(s, "column", dark, i * 2.5, 0.49, 12.5, 0.15, 0.98, 0.15);
        part(s, "column", 0xf2cf7a, i * 2.5, 0.8, 12.5, 0.157, 0.07, 0.157);
      }
  if (index !== 1) for (const x of [-16, -6, 11, 19]) post(x, 5, 4.4);
  if (index !== 1) for (const x of [-23, -15, -10, 12, 18, 24]) tree(x, 4, 4 + rng() * 3);
  for (const x of [-5, 13]) {
    for (let i = 0; i < 5; i++) box(s, 0xb26942, x, 0.51, 14 + i * 0.115, 2.5, 0.09, 0.105);
    for (let i = 0; i < 3; i++) box(s, 0xab5a38, x, 0.69 + i * 0.14, 14, 2.5, 0.095, 0.09);
    for (const m of [-0.95, 0.95]) box(s, dark, x + m, 0.25, 14.2, 0.09, 0.5, 0.52);
  }
  if (index === 0) flinders(k, s);
  if (index === 1) southern(k, s);
  if (index === 2) collins(k, s);
  if (index === 3) mcg(k, s);
  if (index === 4) parliament(k, s);
}

function flinders({ box, part, line, label }: Kit, s: T.Group) {
  const rust = 0x9b452a,
    brass = 0xffc467,
    deep = 0x245858;
  box(s, ochre, 0, 3.6, -3.1, 59, 7.2, 5.8);
  for (const y of [0.5, 3.4, 6.63, 7.26]) box(s, y === 3.4 ? rust : cream, 0, y, -0.15, 59, 0.26, 0.58);
  for (let i = -11; i <= 11; i++) {
    if (Math.abs(i) < 2) continue;
    const x = i * 2.55;
    box(s, brick, x - 1.25, 3.55, 0.02, 0.31, 7, 0.55);
    for (const y of [1.76, 5.1]) {
      box(s, rust, x, y, 0.04, 1.75, 2.48, 0.23);
      box(s, 0x30505c, x, y, 0.19, 1.41, 2.14, 0.16);
      box(s, cream, x, y + 0.38, 0.31, 1.42, 0.1, 0.09);
      for (const dx of [-0.34, 0.34]) box(s, stone, x + dx, y, 0.3, 0.07, 2.1, 0.13);
      box(s, cream, x, y - 1.17, 0.28, 1.9, 0.16, 0.54);
    }
    box(s, brick, x, 7.65, -0.1, 2.35, 0.5, 0.45);
    for (let j = -2; j < 3; j++) box(s, cream, x + j * 0.43, 7.67, 0.15, 0.12, 0.52, 0.24);
    part(s, "ball", cream, x - 1.25, 7.97, 0.05, 0.44, 0.47, 0.44);
  }
  // Projecting yellow central entrance and glazed fanlight
  box(s, ochre, 0, 4.12, 0.14, 8.8, 8.24, 3.65);
  box(s, dark, 0, 2, 2, 6.36, 4, 0.14);
  part(s, "column", dark, 0, 4.06, 2.01, 6.32, 0.15, 6.32, pi / 2);
  for (let j = 0; j < 19; j++) {
    const a = (j * pi) / 18;
    line(s, 0x9d8e72, [0, 4, 2.12], [3.13 * Math.cos(a), 4 + 3.13 * Math.sin(a), 2.12], 0.064);
  }
  for (const d of [2.65, 4.9, 6.72, 7.26]) part(s, "arch", d > 6 ? cream : brass, 0, 4, 2.18, d, d, 2.9);
  for (const side of [-1, 1]) {
    const x = side * 3.94;
    box(s, brick, x, 4.15, 2.04, 1.15, 8.3, 0.98);
    for (let n = 0; n < 17; n++) box(s, n % 3 ? ochre : cream, x, n * 0.45 + 0.28, 2.51, 1.05, 0.38, 0.19);
    for (const y of [3.85, 7.9, 8.4]) box(s, cream, x, y, 2, 1.55, 0.32, 1.6);
    part(s, "cap", copper, x, 8.59, 2, 1.25, 2.1, 1.25);
    part(s, "cone", deep, x, 9.86, 2, 0.28, 1.17, 0.28);
    for (let n = 0; n < 4; n++) box(s, brick, side * (4.6 + n * 4.9), 1.48, 1.5, 0.16, 2.96, 0.16);
    box(s, copper, side * 14.25, 3, 1, 19.6, 0.22, 2.54);
  }
  for (let j = -3; j <= 3; j++) box(s, brass, j * 0.86, 1.65, 2.26, 0.105, 3.3, 0.21);
  box(s, rust, 0, 3.85, 2.32, 6.95, 0.81, 0.39);
  label(
    s,
    "F L I N D E R S    S T R E E T    S T A T I O N",
    0,
    3.86,
    2.54,
    6.65,
    0.63,
    "rgb(113,49,31)",
    "rgb(255,226,148)",
  );
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.68;
    part(s, "column", 0x212423, x, 3.04, 2.59, 0.666, 0.18, 0.666, pi / 2);
    part(s, "column", 0xffefc2, x, 3.04, 2.7, 0.554, 0.08, 0.554, pi / 2, 0, 0, true);
    for (const angle of [j * 1.7, j * 0.72 + 0.8])
      line(
        s,
        dark,
        [x, 3.04, 2.75],
        [x + 0.204 * Math.sin(angle), 3.04 + 0.204 * Math.cos(angle), 2.75],
        0.036,
      );
  }
  for (let i = 0; i < 5; i++) box(s, stone, 0, 0.08 + i * 0.12, 3.95 - i * 0.39, 7, 0.17, 0.46);
  box(s, cream, 0, 8.2, 0.15, 8.1, 0.42, 4.8);
  // Oxidised copper dome, ribs and lantern
  for (const [y, d, c] of [
    [8.52, 7.65, brick],
    [8.8, 7.75, cream],
    [9.08, 7.48, deep],
  ])
    part(s, "column", c, 0, y, -1, d, 0.32, d);
  part(s, "cap", copper, 0, 9.14, -1, 7.4, 7.7, 7.4);
  for (let i = 0; i < 18; i++) {
    const a = (i * pi) / 9;
    for (let j = 0; j < 7; j++) {
      const rib = (n: number) => [
        3.72 * Math.cos(n * 0.224) * Math.cos(a),
        9.15 + 3.86 * Math.sin(n * 0.224),
        -1 + 3.72 * Math.cos(n * 0.224) * Math.sin(a),
      ];
      line(s, deep, rib(j), rib(j + 1), 0.09);
    }
  }
  part(s, "column", deep, 0, 12.96, -1, 1.42, 0.28, 1.42);
  part(s, "column", 0x28434a, 0, 13.45, -1, 0.98, 0.82, 0.98);
  for (let j = 0; j < 8; j++)
    part(
      s,
      "column",
      brass,
      0.52 * Math.cos((j * pi) / 4),
      13.45,
      -1 + 0.52 * Math.sin((j * pi) / 4),
      0.09,
      0.87,
      0.09,
    );
  part(s, "cap", copper, 0, 13.89, -1, 1.65, 1.6, 1.65);
  part(s, "cone", brass, 0, 15, -1, 0.3, 1.44, 0.3);
}

function southern({ box, line, part, label }: Kit, s: T.Group) {
  const metal = 0x415666,
    white = 0xe2e3dc;
  const roof = (x: number, z: number) => 12 + 2.9 * Math.cos(x * 0.31 + z * 0.12) + 1.35 * Math.sin(z * 0.45);
  for (let i = -28; i < 28; i++) {
    const x = i * 1.25;
    for (let z = -16; z < 23; z += 2) {
      const a = roof(x, z),
        b = roof(x + 1.25, z),
        c = roof(x, z + 2);
      part(
        s,
        "box",
        z % 10 ? 0x99b2bd : 0xcfeaff,
        x + 0.625,
        (b + c) / 2,
        z + 1,
        Math.hypot(b - a, 1.25) + 0.12,
        0.18,
        Math.hypot(c - a, 2) + 0.13,
        -Math.atan((c - a) / 2),
        0,
        Math.atan((b - a) / 1.25),
      );
      line(s, metal, [x, a - 0.36, z], [x, c - 0.36, z + 2], 0.103);
      if (z % 4 === 0) line(s, white, [x, a - 0.33, z], [x + 1.25, b - 0.33, z], 0.16);
    }
  }
  for (const z of [-9, 1, 11])
    for (const x of [-19, -8, 10, 21]) {
      part(s, "column", white, x, 2.8, z, 0.65, 5.6, 0.65);
      for (const dx of [-4, -2, 2, 4]) line(s, white, [x, 4, z], [x + dx, roof(x + dx, z) - 0.12, z], 0.37);
    }
  for (let i = -10; i < 11; i++) {
    const x = i * 3;
    box(s, 0x224670, x, 1.9, 2, 3, 3.6, 3);
    box(s, 0xc5dadd, x, 2.3, 3.5, 2.97, 2.2, 0.1);
    box(s, dark, x, 2.43, 3.58, 2.62, 1.19, 0.09);
    if (i % 3 === 0) box(s, 0xffbc28, x, 1.78, 3.61, 1.68, 2.95, 0.1);
    for (const d of [-0.52, 0.52]) box(s, 0x3a545e, x + d, 2.46, 3.71, 0.79, 0.92, 0.09);
    if (i % 3 === 0) box(s, dark, x, 1.78, 3.74, 0.04, 2.95, 0.07);
    box(s, 0x434654, x, 0.3, 3.49, 2.95, 0.6, 0.1);
    box(s, metal, x, 3.74, 2, 2.99, 0.2, 3.2);
    box(s, 0x4776a9, x, 1.06, 3.51, 2.99, 0.25, 0.06);
  }
  box(s, metal, 0, 5.8, 5, 10, 1.3, 0.38);
  label(s, "02    Southern Cross", 0, 5.8, 5.21, 9.88, 1.19, "rgb(23,55,83)", "white");
  for (const x of [-4, 4]) line(s, dark, [x, 6, 5], [x, roof(x, 5), 5], 0.1);
  for (const z of [4.1, 4.32, 4.93]) box(s, 0xffce37, 0, 0.03, z, 64, 0.02, 0.11);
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
  for (let i = -35; i <= 35; i++) {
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
  box(s, dark, 0, 4.7, 1.32, 7, 2.5, 0.4);
  label(s, "M C G", 0, 4.7, 1.55, 6.8, 2.3, "rgb(21,48,59)", "rgb(255,246,203)");
  for (let i = 0; i < 14; i++) box(s, 0x404834, i * 3 - 19, 0.26, 3.52, 2.89, 0.52, 1.8);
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
