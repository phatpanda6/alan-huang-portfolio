import * as T from "three";
import { front, row } from "./arches";
import { car } from "./collins";
import { METAL, type Kit, pi, STONE } from "./model";

// Parliament House at the top of Bourke Street, drawn from photographs: a
// colonnade between two projecting pavilions on a bluestone base.
const stone = STONE | 0xe2cda8,
  pale = STONE | 0xeedcba,
  bluestone = STONE | 0x55545c,
  iron = 0x1b1f22;
const middle = -3.4,
  steps = 21,
  tread = 0.4,
  rise = 0.165,
  foot = 4.4,
  floor = steps * rise,
  line0 = foot - steps * tread - 0.9; // the columns' centre line
export const stairs = (z: number) => Math.max(0, Math.min(steps, Math.ceil((foot - z) / tread))) * rise;

export function parliament(k: Kit, root: T.Group) {
  const g = k.group(root, middle),
    { box, part, line, shape } = k;
  const half = 13.6;
  const profile = (p: number[][], x: number, y: number, z: number, parts = 28, c = pale) =>
    shape(g, c, new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), parts).translate(x, y, z));
  // The flight of steps, with worn nosings.
  for (let i = 0; i < steps; i++) {
    box(g, STONE | 0x77757c, 0, (i + 0.5) * rise, foot - (i + 0.5) * tread - 0.5, half * 2, rise, tread + 1);
    box(g, 0x9b98a0, 0, (i + 1) * rise + 0.004, foot - i * tread - 0.035, half * 2, 0.012, 0.07);
  }
  const back = line0 - 4.4;
  box(g, STONE | 0x8f8b90, 0, floor / 2, (line0 + back) / 2 - 0.2, half * 2 + 2, floor, 6.2);
  // Fluted columns with entasis stand on square pedestals.
  const flutes = 20;
  function column(x: number, y: number, z: number, h: number, r: number) {
    const rings = 9,
      around = flutes * 4,
      grid = new T.PlaneGeometry(1, 1, around, rings - 1),
      p = grid.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const u = (i % (around + 1)) / around,
        v = 1 - Math.floor(i / (around + 1)) / (rings - 1);
      const wide = r * (1 - 0.17 * v ** 1.8) * (1 - 0.05 * Math.abs(Math.sin(u * flutes * pi)));
      p.setXYZ(i, x + Math.sin(u * 2 * pi) * wide, y + v * h, z + Math.cos(u * 2 * pi) * wide);
    }
    grid.computeVertexNormals();
    shape(g, pale, grid);
    // Moulded base and a scrolled capital with a square abacus.
    for (const [dy, s, t] of [[0.07, 1.32, 0.16], [0.2, 1.16, 0.1], [0.3, 1.22, 0.1]]) part(g, "column", pale, x, y - 0.35 + dy, z, r * 2 * s, t, r * 2 * s);
    part(g, "column", pale, x, y + h + 0.06, z, r * 1.8, 0.14, r * 1.8);
    part(g, "column", pale, x, y + h + 0.24, z, r * 2.15, 0.24, r * 2.15);
    for (const sx of [-1, 1]) part(g, "column", pale, x + sx * r * 0.98, y + h + 0.24, z, 0.32, r * 2.1, 0.32, pi / 2);
    box(g, pale, x, y + h + 0.46, z, r * 2.5, 0.17, r * 2.5);
  }
  const colH = 7.1,
    base = floor + 1.35;
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 2.62;
    box(g, stone, x, floor + 0.46, line0, 1.36, 0.92, 1.36);
    for (const [y, w] of [[0.1, 1.52], [0.94, 1.5]]) box(g, pale, x, floor + y, line0, w, 0.14, w);
    column(x, base, line0, colH, 0.5);
    // Balusters between the pedestals at the outer bays, open in the middle.
    if (i < 9 && (i < 2 || i > 6)) {
      box(g, pale, x + 1.31, floor + 0.93, line0, 1.3, 0.12, 0.34);
      for (let j = 0; j < 5; j++) part(g, "stub", pale, x + 0.83 + j * 0.24, floor + 0.5, line0, 0.15, 0.78, 0.15);
    }
  }
  // Entablature: architrave, plain frieze, dentils and a deep cornice.
  function entablature(x: number, w: number, z: number, d: number, y: number) {
    for (const [dy, h, out] of [[0.16, 0.32, 0], [0.46, 0.28, 0.05], [0.66, 0.1, 0.12], [1, 0.58, 0], [1.66, 0.12, 0.42], [1.82, 0.2, 0.62], [1.98, 0.12, 0.72]])
      box(g, dy > 0.9 && dy < 1.1 ? stone : pale, x, y + dy, z, w + out * 2, h, d + out * 2);
    const n = Math.round(w / 0.34);
    for (let i = 0; i <= n; i++) box(g, pale, x - w / 2 + (i * w) / n, y + 1.45, z + d / 2 + 0.17, 0.18, 0.24, 0.34);
  }
  const head = base + colH + 0.55;
  entablature(0, half * 2, line0 - 0.2, 1.3, head);
  box(g, stone, 0, head + 1, line0 - 2.6, half * 2, 2, 5);
  const urn = [[0, 0], [0.22, 0], [0.22, 0.08], [0.08, 0.15], [0.08, 0.24], [0.21, 0.4], [0.27, 0.6], [0.24, 0.68], [0.12, 0.74], [0.15, 0.8], [0.07, 0.95], [0, 0.98]];
  const parapet = head + 2.04;
  box(g, stone, 0, parapet + 0.42, line0, half * 2, 0.84, 0.5);
  box(g, pale, 0, parapet + 0.9, line0, half * 2 + 0.1, 0.13, 0.66);
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 2.62;
    box(g, pale, x, parapet + 0.52, line0, 0.84, 1.04, 0.64);
    profile(urn, x, parapet + 1.04, line0, 14);
  }
  // Behind the columns: doors, lit windows, a coffered ceiling and lanterns.
  front(k, g, {
    x: [-half, half], y: [floor, head + 0.3], z: back, wall: stone, ring: pale, thick: 0.26, sash: 0x2e1d12, glow: 0xffc37a,
    openings: [
      ...[-4, -3, -2, 2, 3, 4].map((i) => ({ x: i * 2.62, y: floor + 1.1, w: 1.2, h: 2.6, rise: 0 })),
      ...[-1, 1].map((i) => ({ x: i * 2.62, y: floor + 0.05, w: 1.3, h: 2.9, rise: 1 })),
      { x: 0, y: floor + 0.05, w: 1.75, h: 3.3, rise: 1 },
      ...row(-11.8, 11.8, 9, floor + 5.7, 0.95, 1.25, 0),
    ],
  });
  for (const [x, w, h] of [[0, 1.75, 3.3], [-2.62, 1.3, 2.9], [2.62, 1.3, 2.9]]) {
    for (const s of [-1, 1]) {
      box(g, 0x7a4a25, x + (s * w) / 4, floor + h / 2, back - 0.2, w / 2 - 0.03, h, 0.08);
      for (let j = 0; j < 4; j++) box(g, 0x9a6435, x + (s * w) / 4, floor + h * (0.14 + j * 0.24), back - 0.15, w / 2 - 0.26, h * 0.16, 0.04);
    }
    box(g, 0x5d3519, x, floor + h, back - 0.16, w, 0.1, 0.1);
  }
  for (const i of [-4, -3, -2, 2, 3, 4]) {
    box(g, pale, i * 2.62, floor + 4.1, back + 0.16, 1.9, 0.16, 0.5);
    for (const s of [-1, 1]) box(g, pale, i * 2.62 + s * 0.74, floor + 3.86, back + 0.12, 0.16, 0.4, 0.34);
  }
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 2.62;
    box(g, pale, x, (floor + head) / 2, back + 0.08, 0.72, head - floor, 0.24);
    box(g, pale, x, head + 0.1, (line0 + back) / 2, 0.7, 0.4, 4);
    if (i === 9) continue;
    line(g, iron, [x + 1.31, head + 0.2, line0 - 2], [x + 1.31, head - 1.3, line0 - 2], 0.03);
    part(g, "ball", 0xffe3ab, x + 1.31, head - 1.62, line0 - 2, 0.42, 0.56, 0.42, 0, 0, 0, true);
    part(g, "hoop", iron, x + 1.31, head - 1.62, line0 - 2, 0.56, 0.56, 0.5, pi / 2);
    part(g, "cone", iron, x + 1.31, head - 1.24, line0 - 2, 0.36, 0.26, 0.36);
  }

  for (const s of [-1, 1]) pavilion(s);
  // A pavilion: rusticated bluestone, paired giant pilasters and an attic.
  function pavilion(s: number) {
    const w = 8.4,
      x = s * (half + w / 2 + 0.05),
      z = 0.2,
      deep = 13;
    const mid = z - deep / 2;
    box(g, bluestone, x, floor / 2 + 0.2, mid, w + 0.5, floor + 0.4, deep + 0.5);
    for (let i = 0; i < 7; i++) box(g, 0x35343a, x, 0.5 + i * 0.48, mid, w + 0.52, 0.045, deep + 0.52);
    box(g, pale, x, floor + 0.5, mid, w + 0.7, 0.24, deep + 0.7);
    box(g, stone, x, (floor + head) / 2 + 0.3, mid - 0.3, w - 0.3, head - floor, deep - 0.8);
    front(k, g, {
      x: [x - w / 2 + 0.1, x + w / 2 - 0.1], y: [floor + 0.5, head], z: z - 0.1, wall: stone, ring: pale, thick: 0.24, sash: 0x2e1d12, glow: 0xffc37a,
      openings: [{ x, y: floor + 1.5, w: 1.35, h: 2.3, rise: 1 }, { x, y: floor + 6, w: 1.15, h: 1.5, rise: 0 }],
    });
    // Balcony on brackets under the upper window.
    box(g, pale, x, floor + 5.5, z + 0.35, 2.7, 0.18, 0.9);
    box(g, pale, x, floor + 6.25, z + 0.7, 2.7, 0.1, 0.2);
    for (let j = 0; j < 9; j++) part(g, "stub", pale, x - 1.2 + j * 0.3, floor + 5.9, z + 0.7, 0.14, 0.62, 0.14);
    for (const j of [-0.9, 0.9]) box(g, pale, x + j, floor + 5.1, z + 0.2, 0.26, 0.6, 0.5);
    for (const j of [-3.7, -2.35, 2.35, 3.7]) {
      box(g, stone, x + j, floor + 1.05, z + 0.12, 1.02, 0.9, 0.5);
      box(g, pale, x + j, floor + 1.55, z + 0.14, 1.12, 0.14, 0.56);
      box(g, pale, x + j, base + colH / 2 + 0.05, z + 0.1, 0.78, colH + 0.3, 0.42);
      for (let f = -2; f <= 2; f++) box(g, STONE | 0xc8b48f, x + j + f * 0.13, base + colH / 2, z + 0.31, 0.035, colH - 0.7, 0.02);
      box(g, pale, x + j, head - 0.36, z + 0.16, 0.9, 0.3, 0.52);
      for (const v of [-1, 1]) part(g, "column", pale, x + j + v * 0.38, head - 0.34, z + 0.2, 0.3, 0.52, 0.3, pi / 2);
      box(g, pale, x + j, head - 0.1, z + 0.18, 1.06, 0.18, 0.6);
    }
    entablature(x, w, mid, deep, head);
    // Attic storey with carved panels, a second cornice and urns.
    const y = head + 2.05;
    box(g, stone, x, y + 1.35, mid, w - 0.7, 2.7, deep - 0.7);
    for (const j of [-3.5, -1.6, 1.6, 3.5]) box(g, pale, x + j, y + 1.35, z - 0.28, 0.6, 2.7, 0.3);
    for (const j of [-2.55, 0, 2.55]) {
      box(g, STONE | 0xc8b48f, x + j, y + 1.4, z - 0.36, j ? 1.05 : 2.3, 1.5, 0.1);
      part(g, "ring", pale, x + j, y + 1.4, z - 0.3, j ? 0.8 : 1.15, j ? 0.8 : 1.15, 2.2);
      part(g, "bead", pale, x + j, y + 1.4, z - 0.3, 0.42, 0.52, 0.2);
      for (const v of [-1, 1]) part(g, "bead", pale, x + j + v * (j ? 0.38 : 0.8), y + 1.18, z - 0.3, 0.36, 0.2, 0.14, 0, 0, v * 0.6);
    }
    for (const [dy, out] of [[2.7, 0.1], [2.86, 0.36], [3, 0.5]]) box(g, pale, x, y + dy, mid, w - 0.7 + out * 2, 0.16, deep - 0.7 + out * 2);
    for (const j of [-3.6, -2.5, 2.5, 3.6]) {
      box(g, pale, x + j, y + 3.35, z - 0.35, 0.66, 0.55, 0.66);
      profile(urn, x + j, y + 3.62, z - 0.35, 14);
    }
    box(g, stone, x, y + 3.5, z - 0.6, 3.4, 0.85, 0.8);
    box(g, pale, x, y + 3.98, z - 0.6, 3.7, 0.14, 1);
    part(g, "cap", pale, x, y + 4.02, z - 0.6, 2.6, 1.1, 1);
    flag(x, y + 4.6, z - 2, s);
  }
  function flag(x: number, y: number, z: number, s: number) {
    part(g, "rod", METAL | 0xd8d8d2, x, y + 2.4, z, 0.09, 5.6, 0.09);
    part(g, "ball", 0xd9b45c, x, y + 5.25, z, 0.2, 0.2, 0.2);
    for (let i = 0; i < 12; i++) {
      const u = i / 12,
        wave = Math.sin(u * 7 + s) * 0.16 * u;
      part(g, "box", 0x1f3a86, x + 0.14 + u * 2.3, y + 4.45 - u * u * 0.35, z + wave, 0.21, 1.25, 0.03, 0, Math.cos(u * 7 + s) * -0.4);
      if (i < 5) box(g, i === 2 ? 0xc8303a : 0xe9e6e0, x + 0.14 + u * 2.3, y + 4.72 - u * u * 0.35, z + wave + 0.02, 0.2, i === 2 ? 0.62 : 0.12, 0.03);
      if (i > 5 && i % 2) part(g, "bead", 0xf4f2ea, x + 0.14 + u * 2.3, y + 4.2 + (i % 4) * 0.13, z + wave + 0.03, 0.15, 0.15, 0.04);
    }
  }
  // Lamp standards with a crown of globes, on bluestone plinths.
  function lamp(x: number, y: number, z: number) {
    box(g, bluestone, x, y + 0.5, z, 1.2, 1, 1.2);
    box(g, STONE | 0x77757c, x, y + 1.06, z, 1.4, 0.14, 1.4);
    profile([[0.42, 0], [0.4, 0.12], [0.2, 0.3], [0.24, 0.6], [0.12, 0.8], [0.09, 1.7], [0.15, 1.78], [0.08, 1.9], [0.07, 2.5], [0, 2.52]], x, y + 1.12, z, 14, iron);
    for (let i = 0; i < 4; i++) {
      const a = i * (pi / 2) + 0.5,
        dx = Math.sin(a) * 0.55,
        dz = Math.cos(a) * 0.55;
      line(g, iron, [x, y + 2.85, z], [x + dx, y + 3.05, z + dz], 0.05);
      line(g, iron, [x + dx, y + 3.05, z + dz], [x + dx, y + 3.2, z + dz], 0.07);
      part(g, "ball", 0xffe9bd, x + dx, y + 3.38, z + dz, 0.38, 0.4, 0.38, 0, 0, 0, true);
    }
    part(g, "ball", 0xfff0cf, x, y + 3.95, z, 0.48, 0.52, 0.48, 0, 0, 0, true);
    part(g, "cone", iron, x, y + 4.3, z, 0.24, 0.26, 0.24);
  }
  for (const s of [-1, 1]) {
    // Bluestone flank beside the steps, then a balustraded forecourt.
    box(g, bluestone, s * (half - 0.35), floor / 2 - 0.2, foot - 5.4, 0.8, floor + 0.3, 7);
    lamp(s * (half - 0.4), 0, foot + 0.1);
    lamp(s * 5.3, floor, line0 + 1.55);
    lamp(s * (half - 0.4), floor - 0.1, foot - 7.2);
    for (let i = 0; i < 20; i++) part(g, "stub", pale, s * (half + 1.1 + i * 0.4), 0.72, 2.6, 0.19, 0.7, 0.19);
    box(g, bluestone, s * (half + 4.9), 0.18, 2.6, 8.4, 0.38, 0.5);
    box(g, pale, s * (half + 4.9), 1.12, 2.6, 8.4, 0.14, 0.4);
  }
  // A brass handrail down the middle of the steps.
  for (const x of [-1.3, 1.3]) {
    line(g, METAL | 0x8a6c3a, [x, 0.95, foot], [x, floor + 0.95, foot - steps * tread], 0.05);
    for (let i = 0; i <= 5; i++) part(g, "rod", METAL | 0x8a6c3a, x, i * 0.2 * floor + 0.47, foot - i * 0.2 * steps * tread, 0.045, 0.95, 0.045);
  }
  for (const [x, c] of [[-16, 0xf2c21a], [-10.6, 0x23262b], [12, 0x8a9097]]) car(k, g, x, 7, c, c === 0xf2c21a);
}
