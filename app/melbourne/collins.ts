import * as T from "three";
import { crown, front, type Opening, row } from "./arches";
import { tram } from "./carriage";
import { BRICK, GLASS, METAL, PAINT, type Kit, pi, randoms, STONE } from "./model";

// The Gothic row at the west end of Collins Street, drawn from photographs:
// the Olderfleet, Record Chambers, New Zealand Chambers and the old Rialto,
// with the glass towers behind. Fronts stand on z = 1.4, facing the tram stop.
const face = 1.4,
  slate = 0x5b6470,
  cream = STONE | 0xdcc293;

export function collins(k: Kit, root: T.Group) {
  const g = k.group(root),
    { box, part, line, shape, label } = k,
    rng = randoms(477);
  const band = (c: number, x0: number, x1: number, y: number, h: number, out: number, z = face) =>
    box(g, c, (x0 + x1) / 2, y, z + out / 2 - 0.1, x1 - x0, h, out + 0.2);
  // Projecting cornice on a row of small brackets.
  function cornice(c: number, x0: number, x1: number, y: number, out = 0.42) {
    band(c, x0, x1, y, 0.16, out);
    band(c, x0, x1, y - 0.15, 0.13, out * 0.62);
    const n = Math.round((x1 - x0) / 0.32);
    for (let i = 0; i < n; i++) box(g, c, x0 + ((i + 0.5) * (x1 - x0)) / n, y - 0.29, face + out * 0.24, 0.13, 0.17, out * 0.55);
  }
  // Stripes of a second stone on the wall between openings.
  function piers(c: number, gaps: Opening[], x0: number, x1: number, heights: number[]) {
    const edges = [x0, ...gaps.flatMap(({ x, w }) => [x - w / 2 - 0.2, x + w / 2 + 0.2]), x1];
    for (let i = 0; i < edges.length; i += 2) for (const y of heights) band(c, edges[i], edges[i + 1], y, 0.12, 0.03);
  }
  function pinnacle(c: number, x: number, y: number, h: number, w = 0.34, z = face) {
    box(g, c, x, y + h * 0.27, z, w, h * 0.54, w);
    box(g, c, x, y + h * 0.55, z, w * 1.4, h * 0.05, w * 1.4);
    part(g, "wedge", c, x, y + h * 0.62, z, w * 1.1, h * 0.1, w * 1.1);
    part(g, "cone", c, x, y + h * 0.82, z, w * 0.95, h * 0.46, w * 0.95);
    part(g, "bead", c, x, y + h * 1.03, z, w * 0.36, w * 0.4, w * 0.36);
  }
  const gable = (c: number, x: number, y: number, w: number, h: number, z: number, depth: number) =>
    shape(
      g,
      c,
      new T.ExtrudeGeometry(new T.Shape([new T.Vector2(x - w / 2, y), new T.Vector2(x + w / 2, y), new T.Vector2(x, y + h)]), {
        depth,
        bevelEnabled: false,
      }).translate(0, 0, z - depth),
    );
  // Coping along both slopes of a gable, with crockets.
  function coping(c: number, x: number, y: number, w: number, h: number, z = face + 0.08) {
    for (const s of [-1, 1]) {
      line(g, c, [x + (s * w) / 2, y, z], [x, y + h + 0.04, z], 0.2);
      for (let i = 1; i < 5; i++) part(g, "bead", c, x + s * (w / 2) * (1 - i / 5), y + (h * i) / 5 + 0.13, z, 0.17, 0.2, 0.17);
    }
  }
  const roof = (c: number, x: number, y: number, w: number, h: number, back = 1.4) =>
    part(g, "box", c, x, y + h / 2, face - back, w, h * 1.12, 0.12, -0.5);
  const bulk = (c: number, x0: number, x1: number, h: number) => box(g, c, (x0 + x1) / 2, h / 2, face - 5.4, x1 - x0, h, 9.6);

  olderfleet();
  record();
  zealand();
  rialto();
  offices();

  function olderfleet() {
    const [a, b, c, d] = [-13.4, -8.9, -5.5, -1],
      red = 0x8d5148,
      pink = STONE | 0xb39a90;
    bulk(BRICK | 0x8a5240, a, d, 11.4);
    // Ground arcade of tall shop windows around a central porch.
    front(k, g, {
      x: [a, d], y: [0, 4.3], z: face, wall: cream, ring: cream, thick: 0.24, shaft: pink, sash: 0x25231f, glow: 0x57442f,
      openings: [...row(a + 0.15, b - 0.1, 3, 0.45, 1.1, 1.85, 1.45), { x: (b + c) / 2, y: 0.05, w: 2.1, h: 2.05, rise: 1.25 }, ...row(c + 0.1, d - 0.15, 3, 0.45, 1.1, 1.85, 1.45)],
    });
    box(g, 0xffd28a, (b + c) / 2, 1.5, face - 0.5, 1.5, 2.7, 0.03, true);
    for (let i = -4; i <= 4; i++) box(g, 0x1d2021, (b + c) / 2 + i * 0.22, 1.4, face - 0.2, 0.035, 2.8, 0.035);
    // A carved frieze of quatrefoils.
    for (let i = 0; i < 33; i++) part(g, "ring", STONE | 0xeadbb8, a + 0.35 + i * 0.362, 4, face + 0.03, 0.3, 0.3, 0.8);
    cornice(cream, a, d, 4.62, 0.4);
    for (const [y, h] of [[4.95, 1.35], [7.95, 1.3]]) {
      const openings: Opening[] = [
        ...row(a + 0.2, b - 0.2, 4, y + 0.35, 0.68, h, 1.35),
        ...row(b + 0.3, c - 0.3, 2, y + 0.35, 0.95, h, 1.3),
        ...row(c + 0.2, d - 0.2, 4, y + 0.35, 0.68, h, 1.35),
      ];
      front(k, g, { x: [a, d], y: [y - 0.2, y + 2.75], z: face, wall: cream, ring: STONE | 0xeadbb8, second: y > 7 ? undefined : STONE | 0xc99f86, thick: 0.17, shaft: pink, sash: 0x6b2c26, openings });
      for (const o of openings) for (const s of [-1, 1]) part(g, "ring", cream, o.x + s * o.w * 0.72, crown(o) + 0.1, face + 0.02, 0.24, 0.24, 0.7);
      cornice(cream, a, d, y + 2.75, y > 7 ? 0.6 : 0.34);
      band(cream, a, d, y + 0.12, 0.14, 0.2);
    }
    // Clustered shafts climb the front between the bays.
    for (const x of [a + 0.08, b, c, d - 0.08]) {
      box(g, cream, x, 5.3, face + 0.06, 0.44, 10.6, 0.3);
      for (const s of [-1, 0, 1]) part(g, "rod", pink, x + s * 0.14, 5.4, face + 0.24 - Math.abs(s) * 0.06, 0.13, 10.2, 0.13);
      for (const y of [0.2, 2.6, 4.5, 7.7, 10.5]) box(g, cream, x, y, face + 0.13, 0.58, 0.2, 0.46);
      pinnacle(cream, x, 10.9, 2.5, 0.42, face + 0.05);
    }
    // Pierced parapet, dormers and slate behind it.
    for (const [x0, x1] of [[a, b], [c, d]]) {
      band(cream, x0, x1, 11.55, 0.12, 0.2);
      for (let i = 0; i < 12; i++) part(g, "arch", cream, x0 + 0.4 + i * 0.34, 11.15, face + 0.04, 0.33, 0.6, 1.4);
      roof(slate, (x0 + x1) / 2, 11.2, x1 - x0, 2.1);
      for (const s of [0.25, 0.75]) {
        const x = x0 + (x1 - x0) * s;
        gable(red, x, 11.3, 1.05, 1.75, face - 0.45, 0.8);
        coping(0x6d322d, x, 11.3, 1.1, 1.75, face - 0.4);
        box(g, GLASS | 0x20262b, x, 11.8, face - 0.43, 0.3, 0.7, 0.03);
      }
    }
    const mid = (b + c) / 2;
    gable(cream, mid, 10.9, 3.3, 3.1, face + 0.05, 0.5);
    coping(STONE | 0xeadbb8, mid, 10.9, 3.4, 3.1, face + 0.1);
    for (const x of [-0.46, 0, 0.46]) {
      box(g, 0x6b2c26, mid + x, 11.65 + (x ? 0 : 0.12), face + 0.07, 0.34, x ? 0.85 : 1.1, 0.03);
      part(g, "arch", cream, mid + x, 12.05 + (x ? 0 : 0.16), face + 0.08, 0.42, 0.55, 1.4);
    }
    // The dark red clock turret and its spire.
    const maroon = 0x74333a,
      back = face - 1.7;
    box(g, slate, mid, 13.3, back, 2.6, 2.4, 2.4);
    box(g, maroon, mid, 14.9, back, 1.6, 1.5, 1.6);
    box(g, 0x8b4448, mid, 15.7, back, 2, 0.16, 2);
    part(g, "column", 0xf0ead8, mid, 14.95, back + 0.83, 0.86, 0.05, 0.86, pi / 2);
    line(g, 0x1b1b1b, [mid, 14.95, back + 0.88], [mid + 0.2, 15.15, back + 0.88], 0.04);
    line(g, 0x1b1b1b, [mid, 14.95, back + 0.88], [mid - 0.05, 15.27, back + 0.88], 0.03);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        part(g, "rod", maroon, mid + sx * 0.8, 16.3, back + sz * 0.8, 0.14, 1.1, 0.14);
        part(g, "cone", maroon, mid + sx * 0.8, 17.2, back + sz * 0.8, 0.3, 0.8, 0.3);
      }
    for (const s of [-0.4, 0, 0.4]) part(g, "rod", maroon, mid + s, 16.2, back + 0.72, 0.09, 0.9, 0.09);
    box(g, 0x2a1a1c, mid, 16.2, back, 1.2, 0.9, 1.2);
    box(g, maroon, mid, 16.75, back, 1.8, 0.14, 1.8);
    part(g, "cone", 0x51424c, mid, 18.4, back, 1.75, 3.3, 1.75);
    part(g, "rod", maroon, mid, 20.4, back, 0.05, 1, 0.05);
    part(g, "bead", 0xc9a04a, mid, 20.2, back, 0.17, 0.17, 0.17);
  }

  function record() {
    const [a, b] = [-1, 4.6],
      tan = STONE | 0xb08a60,
      pale = STONE | 0xc9a97c,
      m = (a + b) / 2;
    bulk(STONE | 0x8f7354, a, b, 11.8);
    front(k, g, {
      x: [a, b], y: [0, 3.9], z: face, wall: tan, ring: pale, thick: 0.2, sash: 0x2b1d15, glow: 0xf7b563,
      openings: [{ x: a + 0.75, y: 0.05, w: 0.85, h: 2.2, rise: 1 }, { x: m, y: 0.4, w: 2.5, h: 2.5, rise: 0 }, { x: b - 0.75, y: 0.05, w: 0.85, h: 2.2, rise: 1 }],
    });
    box(g, 0x23201d, m, 2.72, face - 0.1, 2.5, 0.42, 0.1);
    label(g, "RECORD CHAMBERS", m, 2.72, face - 0.04, 2.1, 0.24, "rgb(35,32,29)", "rgb(226,205,160)");
    cornice(pale, a, b, 4.1, 0.45);
    front(k, g, { x: [a, b], y: [4.1, 7.1], z: face, wall: tan, ring: pale, thick: 0.18, sash: 0x35241a, openings: row(a + 0.2, b - 0.2, 4, 4.7, 0.78, 1.45, 1) });
    cornice(pale, a, b, 7.1, 0.5);
    front(k, g, { x: [a, b], y: [7.1, 9.9], z: face, wall: tan, ring: pale, thick: 0.18, sash: 0x7b4a2c, openings: row(a + 0.2, b - 0.2, 4, 7.55, 0.78, 1.4, 1) });
    cornice(pale, a, b, 9.95, 0.62);
    for (let i = 0; i <= 4; i++) {
      const x = a + 0.28 + (i * (b - a - 0.56)) / 4;
      for (const [y, h] of [[5.6, 2.8], [8.5, 2.5]]) {
        box(g, pale, x, y, face + 0.07, 0.32, h, 0.2);
        box(g, pale, x, y + h / 2 - 0.1, face + 0.12, 0.44, 0.24, 0.32);
        box(g, pale, x, y - h / 2 + 0.12, face + 0.1, 0.42, 0.22, 0.28);
      }
    }
    // A curved pediment over the middle bays.
    const bow = new T.Shape();
    bow.absarc(m, 9.2, 1.75, pi * 0.2, pi * 0.8, false);
    shape(g, pale, new T.ExtrudeGeometry(bow, { depth: 0.55, bevelEnabled: false }).translate(0, 0, face));
    part(g, "bead", tan, m, 10.45, face + 0.56, 1.5, 0.3, 0.2);
    front(k, g, { x: [a, b], y: [10, 11.8], z: face - 0.1, wall: tan, ring: pale, thick: 0.1, sash: 0x35241a, openings: row(a + 0.2, b - 0.2, 8, 10.5, 0.4, 0.6, 1) });
    cornice(pale, a, b, 11.9, 0.5);
    for (let i = 0; i < 17; i++) part(g, "stub", pale, a + 0.4 + i * 0.3, 12.35, face, 0.15, 0.6, 0.15);
    band(pale, a, b, 12.72, 0.14, 0.24);
    box(g, pale, m, 12.95, face, 2.2, 0.9, 0.3);
    for (const x of [a + 0.25, m - 1.2, m + 1.2, b - 0.25]) {
      box(g, pale, x, 12.4, face, 0.36, 0.95, 0.36);
      part(g, "bead", pale, x, 13.15, face, 0.34, 0.5, 0.34);
    }
  }

  function zealand() {
    const [a, b] = [4.6, 11],
      red = BRICK | 0x9c4b3a,
      buff = STONE | 0xe2c9a4,
      rose = STONE | 0xb8695a,
      grey = STONE | 0x8d8785;
    bulk(BRICK | 0x82453a, a, b, 13.6);
    front(k, g, { x: [a, b], y: [0, 4.2], z: face, wall: red, ring: buff, second: rose, thick: 0.3, shaft: grey, sash: 0x1d1c1c, openings: row(a + 0.35, b - 0.35, 3, 0.1, 1.35, 1.9, 1.5) });
    band(grey, a, b, 0.35, 0.7, 0.12);
    cornice(buff, a, b, 4.45, 0.45);
    front(k, g, { x: [a, b], y: [4.4, 7.5], z: face, wall: red, ring: buff, second: rose, thick: 0.24, shaft: buff, sash: 0x2b2422, openings: row(a + 0.4, b - 0.4, 4, 4.95, 0.92, 1.25, 1.45) });
    piers(buff, row(a + 0.4, b - 0.4, 4, 0, 0.92, 0, 0), a, b, [5.3, 5.75, 6.2]);
    cornice(rose, a, b, 7.6, 0.4);
    front(k, g, { x: [a, b], y: [7.6, 10.9], z: face, wall: buff, ring: buff, second: rose, thick: 0.24, shaft: grey, sash: 0x2b2422, openings: row(a + 0.4, b - 0.4, 5, 8.15, 0.78, 1.55, 1.4) });
    for (let i = 0; i < 19; i++) part(g, "ring", rose, a + 0.35 + i * 0.317, 10.62, face + 0.03, 0.24, 0.24, 0.8);
    cornice(rose, a, b, 11.1, 0.45);
    front(k, g, { x: [a, b], y: [11.1, 13], z: face, wall: rose, ring: buff, thick: 0.1, shaft: buff, sash: 0x211c1b, openings: row(a + 0.3, b - 0.3, 10, 11.45, 0.4, 0.8, 1.4) });
    cornice(rose, a, b, 13.25, 0.75);
    for (const x of [a + 0.14, b - 0.14]) {
      box(g, buff, x, 6.7, face + 0.08, 0.4, 13.3, 0.32);
      for (const y of [1.4, 4.4, 7.6, 11.1]) box(g, rose, x, y, face + 0.13, 0.52, 0.24, 0.44);
      pinnacle(buff, x, 13.3, 1.7, 0.4);
    }
    for (let i = 0; i < 4; i++) {
      const x = a + 0.95 + i * 1.5;
      gable(rose, x, 13.3, 1.2, 1.15, face - 0.05, 0.5);
      coping(buff, x, 13.3, 1.2, 1.15, face);
    }
    roof(slate, (a + b) / 2, 13.2, b - a, 2);
  }

  function rialto() {
    const [a, b] = [11, 26],
      ochre = STONE | 0xd9ad6a,
      red = BRICK | 0xa04f38,
      lead = 0xaeb4b8,
      tx = a + 1.7;
    bulk(BRICK | 0x8a4a38, a, b, 12);
    const levels = [
      [0, 3.9, 1.25, 1.75],
      [3.9, 6.9, 0.85, 1.3],
      [6.9, 9.7, 0.75, 1.25],
      [9.7, 12.2, 0.6, 1.05],
    ];
    levels.forEach(([y0, y1, w, h], n) => {
      front(k, g, { x: [a + 3, b], y: [y0, y1], z: face, wall: n ? red : ochre, ring: ochre, second: n ? BRICK | 0x8f4331 : undefined, thick: 0.2, shaft: ochre, sash: 0x4a1f1c, openings: row(a + 3.2, b - 0.2, n ? 9 : 6, y0 + 0.5, w, h, 1.35) });
      cornice(ochre, a + 3, b, y1, 0.36);
      if (n) piers(ochre, row(a + 3.2, b - 0.2, 9, 0, w, 0, 0), a + 3, b, [0.75, 1.15, 1.55].map((y) => y0 + y));
      // The corner tower repeats the storeys around a drum.
      part(g, "column", n ? red : ochre, tx, (y0 + y1) / 2, face - 0.5, 3.1, y1 - y0, 3.1);
      for (const y of [0.05, 0.9, 1.4]) part(g, "column", ochre, tx, y0 + y, face - 0.5, 3.2, 0.16, 3.2);
      for (let i = -3; i <= 3; i++) {
        const t = i * 0.52,
          px = tx + Math.sin(t) * 1.57,
          pz = face - 0.5 + Math.cos(t) * 1.57;
        part(g, "box", GLASS | 0x27343d, px, y0 + 0.55 + h * 0.65, pz, 0.46, h * 1.15, 0.08, 0, t);
        part(g, "arch", ochre, px, y0 + 0.5 + h * 1.1, pz, 0.66, 0.62, 2.4, 0, t);
        const e = t + 0.26;
        part(g, "rod", ochre, tx + Math.sin(e) * 1.6, y0 + 0.55 + h * 0.5, face - 0.5 + Math.cos(e) * 1.6, 0.13, h * 1.2, 0.13);
      }
    });
    part(g, "column", ochre, tx, 12.3, face - 0.5, 3.7, 0.3, 3.7);
    part(g, "column", red, tx, 13.1, face - 0.5, 2.9, 1.5, 2.9);
    for (let i = 0; i < 12; i++) part(g, "arch", ochre, tx + Math.sin(i * 0.524) * 1.5, 13.1, face - 0.5 + Math.cos(i * 0.524) * 1.5, 0.6, 0.9, 2.4, 0, i * 0.524);
    part(g, "column", ochre, tx, 13.95, face - 0.5, 3.4, 0.22, 3.4);
    part(g, "cone", lead, tx, 16.5, face - 0.5, 3.3, 5, 3.3);
    part(g, "rod", 0x4a4f54, tx, 19.4, face - 0.5, 0.06, 1.2, 0.06);
    for (const x of [a + 5, a + 9.5, a + 13.5]) {
      gable(red, x, 12.2, 2.8, 2.7, face, 0.5);
      coping(ochre, x, 12.2, 2.9, 2.7);
      box(g, GLASS | 0x27343d, x, 13, face + 0.02, 0.6, 1, 0.04);
      part(g, "arch", ochre, x, 13.45, face + 0.05, 0.85, 0.8, 2);
      pinnacle(ochre, x - 1.7, 12.2, 1.9, 0.36);
    }
    roof(lead, (a + b) / 2 + 1.5, 12, b - a - 3, 2.8);
    // The hotel canopy.
    box(g, 0x23252a, a + 4.5, 3.35, face + 1.2, 6.5, 0.3, 2.4);
    for (let i = 0; i < 9; i++) box(g, 0xffdca0, a + 1.7 + i * 0.7, 3.18, face + 1.8, 0.16, 0.03, 0.16, true);
  }

  // Offices either side, the blue solar wall behind the Olderfleet and the
  // two Rialto towers.
  function offices() {
    for (const [a, b, h, c] of [[-24, -13.5, 19, STONE | 0xb9b2a4], [-37, -24.2, 26, STONE | 0x8f8a84], [-52, -37.2, 21, STONE | 0xa99b86], [26.2, 38, 22, STONE | 0xa7a39a], [38.2, 52, 17, STONE | 0x94877a]]) {
      box(g, c, (a + b) / 2, h / 2, face - 5.4, b - a, h, 10.4);
      const n = Math.round((b - a) / 1.9);
      for (let y = 1.7; y < h - 1; y += 2.9)
        for (let i = 0; i < n; i++) {
          const x = a + ((i + 0.5) * (b - a)) / n;
          box(g, GLASS | (rng() < 0.5 ? 0x33464f : 0x445a66), x, y, face - 0.17, 1.25, 1.85, 0.1);
          box(g, c, x, y - 1.02, face - 0.08, 1.45, 0.14, 0.26);
        }
      cornice(c, a, b, h, 0.4);
    }
    box(g, GLASS | 0x3f7cb0, -4, 11, -6.5, 21, 9.5, 5);
    for (let i = 0; i <= 14; i++) box(g, 0xb9c6cf, -14.4 + i * 1.5, 11, -3.96, 0.07, 9.5, 0.07);
    for (let y = 12.3; y < 16; y += 0.95) box(g, 0xb9c6cf, -4, y, -3.96, 21, 0.06, 0.07);
    for (const [x, z, w, h] of [[0, -44, 17, 78], [15, -50, 17, 62]]) {
      box(g, GLASS | 0x4d86b8, x, h / 2, z, w, h, 16);
      for (let i = 0; i <= 8; i++) box(g, METAL | 0x3e6587, x - w / 2 + (i * w) / 8, h / 2, z + 8.05, 0.16, h, 0.12);
      for (let y = 6; y < h; y += 3.4) box(g, METAL | 0x4b7596, x, y, z + 8.04, w, 0.16, 0.1);
    }
    for (const [x, h, c] of [[-26, 46, 0x7f8e98], [-44, 34, 0x9a9287], [36, 40, 0x6b7c88], [54, 52, 0x87929a], [-62, 48, 0x72828d]]) {
      box(g, GLASS | c, x, h / 2, -38, 13, h, 13);
      for (let y = 3; y < h; y += 3) box(g, c, x, y, -31.4, 13.1, 0.8, 0.2);
    }
  }

  // Parked along the kerb, as they are in the photographs.
  const taxi = 0xf2c21a;
  for (const [x, c] of [[-22.4, 0x23262b], [-17.2, taxi], [-12.2, taxi], [-7.2, 0x8a9097], [-2.3, taxi], [8.2, 0x1c2026], [13.1, taxi], [18.2, 0xdedfdd], [23.2, taxi]])
    car(k, g, x, 7, c, c === taxi);
  tram(k, g, "Docklands", -30, 9.4);
}

// A saloon from its side profile, with a narrower glasshouse on top.
export function car({ box, part, shape, group }: Kit, root: T.Group, x: number, z: number, c: number, taxi = false) {
  const g = group(root, x, 0.02, z),
    v = (list: number[][]) => list.map(([a, b]) => new T.Vector2(a, b));
  const side = new T.Shape();
  side.moveTo(-2.3, 0.38);
  side.lineTo(-1.88, 0.3);
  side.absarc(-1.42, 0.32, 0.37, pi, 0, true);
  side.lineTo(1.04, 0.26);
  side.absarc(1.42, 0.32, 0.37, pi, 0, true);
  side.lineTo(2.26, 0.34);
  side.splineThru(v([[2.33, 0.55], [2.2, 0.74], [1.7, 0.84], [1.02, 0.92], [-1.3, 0.96], [-2.16, 0.93], [-2.33, 0.75], [-2.3, 0.38]]));
  const solid = (s: T.Shape, colour: number, wide: number, bevel: number) =>
    shape(
      g,
      colour,
      new T.ExtrudeGeometry(s, { depth: wide - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -wide / 2 + bevel),
    );
  solid(side, PAINT | c, 1.8, 0.09);
  const cabin = (grow: number) => v([[1.12 + grow, 0.86], [0.35 + grow, 1.36 + grow], [-0.8, 1.42 + grow], [-1.86 - grow, 0.9]]);
  const glass = new T.Shape();
  glass.moveTo(1.12, 0.86);
  glass.splineThru(cabin(0).slice(1));
  solid(glass, GLASS | 0x1e282e, 1.52, 0.12);
  part(g, "pill", PAINT | c, -0.28, 1.415, 0, 1.34, 0.09, 1.28);
  for (const s of [-1, 1]) {
    for (const [px, tilt] of [[0.74, 0.98], [-0.32, 0.05], [-1.4, -1.05]]) part(g, "box", PAINT | c, px, 1.14, s * 0.715, 0.08, 0.62, 0.07, s * -0.16, 0, tilt);
    box(g, PAINT | c, 1.0, 1, s * 0.96, 0.12, 0.14, 0.2);
    for (const px of [0.36, -0.72]) box(g, METAL | 0xb9bec2, px - 0.24, 0.79, s * 0.905, 0.17, 0.03, 0.03);
    for (const px of [-0.32, 0.86]) box(g, 0x14171a, px, 0.6, s * 0.9, 0.012, 0.62, 0.012);
    for (const px of [-1.42, 1.42]) {
      part(g, "column", 0x15171a, px, 0.32, s * 0.79, 0.65, 0.2, 0.65, pi / 2);
      part(g, "column", METAL | 0xb4babf, px, 0.32, s * 0.885, 0.42, 0.03, 0.42, pi / 2);
      for (let i = 0; i < 5; i++) part(g, "box", 0x2a2d30, px + Math.sin(i * 1.257 + 0.6) * 0.12, 0.32 + Math.cos(i * 1.257 + 0.6) * 0.12, s * 0.902, 0.055, 0.12, 0.012, 0, 0, -(i * 1.257 + 0.6));
    }
    part(g, "bead", 0xf4f6f4, 2.2, 0.66, s * 0.66, 0.2, 0.14, 0.36);
    part(g, "bead", 0x9c1d20, -2.27, 0.78, s * 0.66, 0.12, 0.16, 0.36);
    if (taxi) for (let i = 0; i < 22; i++) box(g, i % 2 ? 0x1b1b1b : 0xf4f0df, 1.3 - i * 0.135, 0.87, s * 0.898, 0.135, 0.055, 0.02);
  }
  for (const px of [2.33, -2.34]) box(g, 0xeeeade, px, 0.5, 0, 0.02, 0.11, 0.38);
  if (taxi) box(g, 0xffe9a8, -0.1, 1.53, 0, 0.18, 0.13, 0.6, true);
}
