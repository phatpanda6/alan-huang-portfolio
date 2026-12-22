import { mcg } from "./mcg";
import { flinders } from "./flinders";
import { southern } from "./southern";
import { tram } from "./carriage";
import { people } from "./people";
import * as T from "three";
import { BRICK, GLASS, LEAF, METAL, PAINT, PAVE, STONE, type Kit, pi, randoms } from "./model";

const cream = 0xffe0a0,
  brick = 0xb05a33,
  dark = 0x1b343c,
  stone = 0xe2c596;

export function landscape(k: Kit, world: T.Group, index: number) {
  const s = k.group(world, -5.35);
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
    // Branches under a loose crown of leaf clusters
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4 + rng(),
        out = h * (0.08 + 0.3 * Math.sqrt((i + 0.5) / 16)),
        dx = Math.cos(a) * out,
        dz = Math.sin(a) * out,
        y = h * (1.02 - 0.42 * (out / (h * 0.38)) ** 2 + (rng() - 0.5) * 0.24);
      if (i % 3 === 0) line(s, 0x57433c, [x, h * 0.36, z], [x + dx, y, z + dz], 0.09);
      const w = h * (0.26 + rng() * 0.12);
      part(s, "bead", LEAF | colors[i % colors.length], x + dx, y, z + dz, w, w * 0.78, w, rng(), rng() * 6, rng());
    }
    part(s, "column", 0x5d4b42, x, 0.25 * h, z, 0.26, h * 0.5, 0.26);
  }
  function tower(x: number, z: number, w: number, h: number, n: number) {
    const facade = [0x577786, 0x435670, 0x899695, 0x9c9487, 0x657883][n % 5];
    box(s, facade, x, h / 2, z, w, h, w);
    box(s, glass, x, h + 0.45, z, w * 0.7, 0.9, w * 0.8);
    if (n % 3 === 0) part(s, "column", dark, x, h + 2, z, 0.1, 3, 0.1);
    for (let y = 0.6; y < h; y += 1.18) {
      box(s, GLASS | (late ? 0x1b2838 : 0x3d5a70), x, y, z, w + 0.06, 0.8, w + 0.06);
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
  if (index === 0) {
    // City and Southbank towers stand well behind the station.
    for (let i = 0; i < 15; i++) if (i !== 7) tower((i - 7) * 13 + rng() * 5, -92 - rng() * 20, 9 + rng() * 6, 20 + rng() * 26, i);
    box(s, GLASS | 0x5d97cb, -22, 36, -104, 14, 72, 14);
    box(s, GLASS | 0x86b8dd, -14, 29, -102, 8, 58, 10);
    box(s, PAINT | 0xd9a93f, -21, 70, -103.6, 11, 11, 14);
  } else if (index !== 1 && index !== 3)
    for (let i = 0; i < 32; i++) {
      const x = (i - 15.5) * 4.1,
        gap = Math.abs(x + 10) < 11 && index !== 2;
      tower(x, -25 - rng() * 11, 3 + rng() * 5, 6 + rng() * (gap ? 5 : 27), i);
    }
  // Buildings continue behind the camera for the return to the vehicle.
  for (let n = -9; n <= 9; n++) {
    tower(n * 6, 41 + rng() * 6, 5.2 + rng(), 6 + rng() * 14, n + 10);
    if (n % 2 === 0) tree(n * 5, 29, 5.5);
    if (n % 3 === 0) post(n * 4, 26, 4.8);
  }
  line(s, dark, [-48, 5.27, 22.6], [48, 5.27, 22.6], 0.028);
  // Paving, kerbs and parallel tracks
  // Bluestone paving. The oval sits below street level, so it stops at the gate.
  const edge = index === 0 ? 12.5 : index === 3 ? 2.4 : -44;
  const paving = PAVE | (late ? 0x6b6870 : index === 1 ? 0xb7b2a8 : 0xa39c93),
    from = index === 1 ? 1.2 : edge;
  box(s, paving, 0, -0.13, (from + 20.94) / 2, 200, 0.25, 20.94 - from);
  box(s, paving, 0, -0.13, 38.2, 200, 0.25, 27.6);
  // The track bed sits below the level platforms on either side.
  box(s, late ? 0x2b2b31 : 0x5a5c5c, 0, -0.32, 22.7, 200, 0.2, 3.5);
  for (const z of [21.9, 23.35]) box(s, METAL | 0x7d8284, 0, -0.2, z, 200, 0.05, 0.09);
  for (const z of [20.15, 20.46]) box(s, 0xe7b341, 0, 0.012, z, 76, 0.012, 0.18);
  if (index === 2 || index === 4) {
    box(s, late ? 0x313044 : 0x6a7073, 0, 0.013, 9, 90, 0.02, 5.8);
    for (const z of [6, 12]) {
      box(s, 0xede3c9, 0, 0.044, z, 90, 0.08, 0.25);
      box(s, 0xbab6a3, 0, 0.028, z + (z === 6 ? 0.72 : -0.72), 90, 0.009, 0.11);
    }
    for (let i = -15; i <= 15; i++) box(s, 0xffe6bc, i * 2, 0.03, 9, 1, 0.011, 0.081);
    for (let i = 0; i < 9; i++) box(s, 0xece0bd, 7 + i * 0.48, 0.031, 9, 0.24, 0.014, 5.6);
  }
  // Tram cables, stops, bollards and street furniture
  if (index === 2 || index === 4) {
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
  if (index > 1) for (const x of [-23, -15, -10, 12, 18, 24]) tree(x, index === 3 ? 13 : 4, 4 + rng() * 3);
  for (const x of [-5, 13]) {
    for (let i = 0; i < 5; i++) box(s, 0xb26942, x, 0.51, 14 + i * 0.115, 2.5, 0.09, 0.105);
    for (let i = 0; i < 3; i++) box(s, 0xab5a38, x, 0.69 + i * 0.14, 14, 2.5, 0.095, 0.09);
    for (const m of [-0.95, 0.95]) box(s, dark, x + m, 0.25, 14.2, 0.09, 0.5, 0.52);
  }
  if (index === 2 || index === 4) {
    const person = people(k, 70 + index);
    for (let i = 0; i < 22 && index === 2; i++) person(s, -14 + rng() * 34, 0, 2.6 + rng() * 2.6, (rng() < 0.5 ? 1 : -1) * (pi / 2), rng() < 0.7 ? "walk" : "stand");
    if (index === 4) for (let i = 0; i < 12; i++) person(s, (rng() - 0.5) * 18, 0.92, 3.95, pi + rng() - 0.5, "stand");
  }
  if (index === 0) flinders(k, world);
  if (index === 1) southern(k, world);
  if (index === 2) collins(k, s);
  if (index === 4) parliament(k, s);
  underpass(k, world);
  return index === 3 ? mcg(k, world) : undefined;
}

// Trams pass under a railway viaduct on the way in and out of every stop. The
// two halves of the ride join there, between identical walls and lamps.
function underpass({ box, part }: Kit, world: T.Group) {
  for (const [from, to] of [
    [-76, -34],
    [19, 62],
  ]) {
    const middle = (from + to) / 2,
      length = to - from;
    for (const [z, face] of [
      [20.35, 1],
      [25.1, -1],
    ]) {
      box(world, 0x17181b, middle, 2.8, z, length, 5.8, 0.24, true);
      for (let x = Math.ceil(from / 5) * 5; x <= to; x += 5) {
        box(world, 0x212327, x, 2.8, z + face * 0.14, 0.7, 5.8, 0.06, true);
        box(world, 0xffe2b0, x + 2.5, 1.98, z + face * 0.15, 0.9, 0.09, 0.05, true);
        box(world, 0x3b372f, x + 2.5, 1.7, z + face * 0.135, 2.3, 0.6, 0.02, true);
      }
      box(world, 0x2b2b2e, middle, 0.9, z + face * 0.16, length, 0.05, 0.05, true);
    }
    box(world, 0x131417, middle, 5.8, 22.7, length, 0.24, 5, true);
    for (const x of [from, to]) {
      for (const z of [19.4, 26.4]) box(world, STONE | 0x6f6c69, x, 3.1, z, 1.6, 6.2, 2);
      box(world, STONE | 0x7b7773, x, 6.6, 22.9, 1.7, 1.2, 9.4);
      box(world, 0x5b5855, x, 7.35, 22.9, 2, 0.3, 9.8);
      part(world, "column", METAL | 0x4b5157, x, 8, 22.9, 0.1, 9.8, 0.1, pi / 2);
    }
  }
}

function collins(k: Kit, s: T.Group) {
  const { box, part } = k;
  for (let i = -4; i <= 4; i++) {
    const x = i * 7.3,
      h = i ? 9 + Math.abs(i % 3) * 1.7 : 15;
    box(s, i % 2 ? STONE | stone : BRICK | 0xa9694a, x, h / 2, -3, 7.27, h, 8);
    for (let y = 1.8; y < h - 1; y += 2.8) {
      for (const dx of [-2.35, 0, 2.35]) {
        box(s, GLASS | 0x304658, x + dx, y, 1.07, 1.52, 2.1, 0.19);
        box(s, stone, x + dx, y, 1.19, 0.085, 2.1, 0.13);
        part(s, "arch", cream, x + dx, y + 0.58, 1.24, 1.95, 1.52, 2.5);
        part(s, "column", cream, x + dx - 1.14, y, 1.24, 0.27, 2.76, 0.27);
      }
      box(s, cream, x, y + 1.35, 1.28, 7.32, 0.26, 0.79);
    }
    box(s, i % 2 ? dark : brick, x, 3.16, 1.9, 7.15, 0.4, 2.1);
  }
  for (const x of [-1.35, 1.35]) box(s, 0xffde86, x, 1.6, 0.44, 1.5, 3, 0.18);
  tram(k, s, "Docklands", -9.6, 7.4);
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
