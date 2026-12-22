import * as T from "three";
import { type Kit, pi, randoms } from "./model";

const stone = 0xf1bf77,
  cream = 0xffdf9b,
  brick = 0x984127,
  iron = 0x243134,
  bronze = 0x435d51;
export function flinders(k: Kit, root: T.Group) {
  const { box, part, line, label, group } = k;
  const s = group(root, 3.7, 0, -4);
  s.rotation.y = 0.1;
  const clock = (parent: T.Group, x: number, y: number, z: number, d: number, n: number) => {
    part(parent, "column", iron, x, y, z, d, 0.17, d, pi / 2);
    part(parent, "column", 0xffefba, x, y, z + 0.09, 0.84 * d, 0.04, 0.84 * d, pi / 2, 0, 0, true);
    for (const a of [n * 0.48, n * 1.75 + 0.2])
      line(
        parent,
        iron,
        [x, y, z + 0.12],
        [x + 0.348 * d * Math.sin(a), y + 0.348 * d * Math.cos(a), z + 0.12],
        d * 0.065,
      );
    if (d > 1)
      for (let j = 0; j < 12; j++)
        part(
          parent,
          "box",
          iron,
          x + 0.355 * d * Math.sin((j * pi) / 6),
          y + 0.355 * d * Math.cos((j * pi) / 6),
          z + 0.123,
          0.043,
          0.09,
          0.04,
          0,
          0,
          (-j * pi) / 6,
        );
  };
  function dome(p: T.Group, x: number, y: number, z: number, r: number) {
    part(p, "column", iron, x, y, z, 2 * r, 0.23, r * 2);
    part(p, "cap", bronze, x, y + 0.09, z, r * 2, r * 1.77, r * 2);
    for (let i = 0; i < 24; i++) {
      const a = (i * pi) / 12;
      const rib = (n: number) => [
        x + r * 1.01 * Math.cos((n * pi) / 12) * Math.cos(a),
        y + 0.09 + r * 0.9 * Math.sin((n * pi) / 12),
        z + r * 1.01 * Math.cos((n * pi) / 12) * Math.sin(a),
      ];
      for (let j = 0; j < 6; j++) line(p, 0x263d35, rib(j), rib(j + 1), 0.052);
    }
    part(p, "column", iron, x, y + r, z, 0.34 * r, 0.33 * r, 0.34 * r);
    part(p, "cap", bronze, x, y + 1.16 * r, z, 0.52 * r, 0.42 * r, 0.52 * r);
    part(p, "cone", iron, x, y + r * 1.48, z, 0.12 * r, 0.43 * r, 0.12 * r);
  }
  box(s, stone, 0, 5.45, -2, 10.4, 10.9, 4);
  for (let i = 0; i < 28; i++) box(s, 0xd59556, 0, 0.3 + i * 0.376, 0.016, 10.3, 0.022, 0.035);
  box(s, iron, 0, 1.61, 0.09, 6.48, 3.23, 0.2);
  part(s, "column", iron, 0, 3.07, 0.12, 6.44, 0.224, 6.44, pi / 2);
  for (const d of [6.45, 6.93]) part(s, "arch", cream, 0, 3.1, 0.318, d, d, 3.7);
  for (let j = 0; j < 23; j++) {
    const a = ((j + 0.5) * pi) / 23;
    part(
      s,
      "box",
      stone,
      3.36 * Math.cos(a),
      3.1 + 3.36 * Math.sin(a),
      0.4,
      0.444,
      0.31,
      0.21,
      0,
      0,
      a - pi / 2,
    );
  }
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.682;
    const h = Math.sqrt(9.99 - x * x);
    box(s, 0xad905f, x, 3.07 + h / 2, 0.27, 0.063, h, 0.12);
    box(s, 0xc49953, x, 1.4, 0.31, 0.091, 2.46, 0.13);
    clock(s, x, 3.12, 0.6, 0.615, j);
    box(s, 0xe1b54a, x, 2.7, 0.56, 0.65, 0.184, 0.16);
  }
  label(
    s,
    "F L I N D E R S    S T R E E T    S T A T I O N",
    0,
    3.73,
    0.68,
    6.48,
    0.478,
    "rgb(37,39,38)",
    "rgb(255,218,148)",
  );
  for (let i = 0; i < 6; i++) box(s, 0xb09f88, 0, 0.055 + i * 0.11, 2.87 - i * 0.4, 7.4, 0.124, 0.43);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 22; j++) box(s, stone, side * 4.46, 0.26 + j * 0.46, 0.25, 1.25, 0.429, 0.64);
    for (const y of [0.7, 7.2, 9.62, 10.56]) box(s, cream, side * 4.46, y, 0.36, 1.56, 0.285, 0.76);
    part(s, "ball", stone, 4.6 * side, 10.84, -0.4, 1.28, 1.6, 1.56);
    for (const [y, c] of [
      [10, iron],
      [10.22, cream],
      [10.45, brick],
    ]) {
      line(s, c, [0, y + 1.86, 0.77], [side * 5.13, y - 0.17, 0.77], 0.23);
    }
  }
  for (let i = -2; i <= 2; i++) {
    box(s, iron, i * 1.38, 8.43, 0.14, 1.12, 1.93, 0.18);
    box(s, brick, i * 1.38, 8.97, 0.28, 1.13, 0.085, 0.13);
    for (const a of [-1, 1]) part(s, "column", 0x976041, i * 1.38 + a * 0.586, 8.4, 0.33, 0.16, 2.06, 0.16);
  }
  for (const y of [7.28, 9.56, 9.88]) box(s, cream, 0, y, 0.48, 8.05, 0.186, 0.48);
  for (let i = -16; i <= 16; i++)
    box(s, stone, i * 0.26, 10.5, 0.24, 0.28, Math.max(0.1, 2.88 - Math.abs(i) * 0.179), 0.41);
  clock(s, 0, 10.31, 0.825, 1.61, 0);
  box(s, stone, 0, 11.62, -3.7, 7.87, 1.64, 6.7);
  dome(s, 0, 12.11, -3.52, 4.16);
  for (const side of [-1, 1]) {
    const flank = group(s, side * 5.15, 0, 0);
    flank.rotation.y = side * 0.63;
    const bays = side > 0 ? 12 : 1;
    for (let i = 0; i < bays; i++) {
      const x = side * (1.86 + 3.72 * i);
      box(flank, brick, x, 4.88, -1.8, 3.76, 9.76, 3.6);
      for (const y of [1.4, 4.87, 7.57]) {
        box(flank, 0x392e28, x, y, 0.05, 2.66, 2.34, 0.16);
        for (const dx of [-0.68, 0, 0.68]) box(flank, 0xba8356, x + dx, y, 0.19, 0.099, 2.29, 0.17);
        box(flank, stone, x, y + 0.26, 0.186, 2.67, 0.085, 0.115);
        box(flank, cream, x, y - 1.13, 0.21, 2.91, 0.18, 0.28);
      }
      part(flank, "arch", stone, x, 7.47, 0.271, 2.94, 2.82, 3.2);
      for (const y of [3.24, 6.1, 9.24, 9.77]) box(flank, stone, x, y, 0.2, 3.8, 0.186, 0.6);
      for (let j = 0; j < 23; j++)
        box(flank, stone, x + side * 1.62, 0.218 + j * 0.42, 0.152, 0.58, 0.39, 0.53);
      if (i % 4 === 0) dome(flank, x, 9.92, -1.66, 1.71);
      box(flank, iron, x, 3.01, 1.08, 3.81, 0.26, 2.81);
    }
    if (side === 1) {
      box(flank, stone, 33, 7.16, -1.55, 3.88, 14.32, 3.88);
      for (const y of [10, 13.87, 14.5]) box(flank, cream, 33, y, -1.55, 4.3, 0.3, 4.3);
      clock(flank, 33, 12, 0.59, 2.7, 3);
      dome(flank, 33, 14.67, -1.55, 1.85);
    } else {
      box(flank, iron, -17, 1.51, -2, 26, 3, 4);
      box(flank, stone, -17, 3.52, 1, 26.1, 0.32, 4.22);
      for (let i = 0; i < 11; i++) {
        part(flank, "column", iron, -4.5 - i * 2.5, 1.71, 2.72, 0.14, 3.42, 0.14);
        box(flank, 0xffe4a3, -4.5 - i * 2.5, 3.3, 2.5, 1, 0.12, 0.18, true);
      }
    }
  }
  for (const x of [-3.9, 10]) {
    part(root, "column", iron, x, 2.31, 2, 0.12, 4.62, 0.12);
    box(root, iron, x, 3.92, 2, 0.42, 1.24, 0.4);
    for (let j = 0; j < 3; j++)
      part(
        root,
        "column",
        j === 0 ? 0xfb3113 : 0x423731,
        x,
        4.32 - j * 0.392,
        2.215,
        0.29,
        0.08,
        0.29,
        pi / 2,
        0,
        0,
        true,
      );
  }
  for (const z of [7.6, 8.79, 10.36, 11.55]) box(root, 0x383d40, 0, 0.035, z, 83, 0.016, 0.068);
  for (const x of [-4.8, -3.6, 2.68, 3.88]) box(root, 0x35373c, x, 0.036, 9, 0.068, 0.015, 5.76);
}

export function southern(k: Kit, root: T.Group) {
  const { line, part, box, label, group, surface } = k,
    steel = 0x34363b,
    gold = 0xffb92b;
  const s = group(root, 4.8, 0, 10.8);
  const roof = (x: number, z: number) =>
    11.6 + 2.94 * Math.cos((x * pi) / 11) + 1.33 * Math.cos((z * pi) / 8);
  const rng = randoms(235);
  // A continuous undulating surface supported by a triangulated space frame.
  const positions: number[] = [],
    colors: number[] = [];
  for (let i = -18; i < 18; i++)
    for (let j = -17; j < 3; j++) {
      const x = i * 2,
        z = j * 3;
      const col = new T.Color(j % 5 === 0 ? 0xf2f9ff : 0xc8a77c).multiplyScalar(0.81 + rng() * 0.18);
      for (const [u, v] of [
        [0, 0],
        [2, 0],
        [0, 3],
        [2, 0],
        [2, 3],
        [0, 3],
      ]) {
        positions.push(x + u, roof(x + u, z + v), z + v);
        colors.push(col.r, col.g, col.b);
      }
      const a = [x, roof(x, z) - 0.19, z],
        b = [x + 2, roof(x + 2, z) - 0.19, z],
        c = [x, roof(x, z + 3) - 0.19, z + 3];
      line(s, steel, a, b, 0.111);
      line(s, steel, a, c, 0.085);
      line(s, steel, b, c, 0.047);
      if (j % 3 === 0) {
        line(s, steel, [x, a[1] - 0.68, z], [x + 2, b[1] - 0.68, z], 0.16);
        line(s, steel, [x, a[1] - 0.68, z], b, 0.072);
        line(s, steel, [x, a[1] - 0.68, z], a, 0.072);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  surface(s, geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  for (const x of [-33, -11, 11, 33])
    for (let z = -45; z < 5; z += 15) {
      part(s, "column", 0x797778, x, 2.6, z, 0.83, 5.2, 0.83);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          line(s, steel, [x, 4.5, z], [x + 4 * a, roof(x + 4 * a, z + 3 * b) - 0.32, z + 3 * b], 0.27);
          line(
            s,
            0xfee097,
            [x, 4.75, z],
            [x + 4 * a, roof(x + 4 * a, z + 3 * b) - 0.65, z + 3 * b],
            0.057,
            true,
          );
        }
    }
  for (let i = -2; i <= 2; i++) {
    const offset = i * 17;
    box(s, 0x9a9188, offset, 0.085, -25, 8, 0.17, 52);
    for (const side of [-1, 1]) {
      box(s, gold, offset + side * 3.62, 0.173, -25, 0.19, 0.015, 52);
      box(s, 0xd35024, offset + side * 3.33, 0.173, -25, 0.23, 0.015, 52);
      const x = offset + side * 6.13;
      box(s, 0x46433f, x, 0.022, -25, 4.4, 0.04, 52);
      for (let n = 0; n < 64; n++) box(s, 0x231f21, x, 0.063, -n * 0.81, 2.9, 0.08, 0.222);
      for (const dx of [-0.86, 0.86]) box(s, 0x999798, x + dx, 0.104, -25, 0.102, 0.14, 52);
      const train = group(s, x, 0, -1 - rng() * 5);
      const paint = i % 2 ? 0xa51c43 : 0x5b3e8a;
      for (let j = 0; j < 3; j++) {
        const z = -j * 14 - 7;
        box(train, 0xbfc2c5, 0, 2, z, 3.22, 3.33, 13.75);
        box(train, paint, 0, 3.38, z, 3.34, 0.61, 13.77);
        box(train, steel, 0, 0.48, z, 3.21, 0.52, 13.92);
        for (const d of [-1, 1])
          for (let n = -4; n < 5; n++)
            box(
              train,
              n % 4 === 0 ? paint : 0x243346,
              1.61 * d,
              2.12,
              z + n * 1.46,
              0.1,
              n % 4 === 0 ? 2.72 : 1.15,
              1.23,
            );
      }
      box(train, paint, 0, 2, 0.01, 3.23, 3.42, 0.63);
      box(train, gold, 0, 2.1, 0.37, 2.67, 3.07, 0.26);
      part(train, "box", 0x172332, 0, 2.37, 0.57, 2.47, 1.31, 0.32, -0.118);
      box(train, steel, 0, 0.53, 0.49, 2.08, 0.43, 0.54);
      for (const dx of [-0.91, 0.91])
        part(train, "column", 0xfffad4, dx, 1.29, 0.56, 0.291, 0.111, 0.291, pi / 2, 0, 0, true);
    }
    for (const z of [-10, -23, -38]) {
      part(s, "column", steel, offset, 2, z, 0.155, 4, 0.155);
      box(s, 0x27263a, offset, 3.69, z, 2.7, 0.78, 0.18);
      label(
        s,
        5 + i * 2 + "A    " + (6 + i * 2) + "A",
        offset,
        3.69,
        z + 0.11,
        2.61,
        0.72,
        "rgb(65,38,85)",
        "white",
      );
      box(s, 0x823346, offset, 1.12, z, 0.84, 1.94, 0.8);
    }
  }
  box(s, 0x415364, 0, 5, -43, 72, 3.72, 2.5);
  for (let x = -34; x < 35; x++) box(s, 0x9ac0cb, x, 5.2, -41.71, 0.892, 2.44, 0.1);
  box(s, steel, 0, 5.81, -2, 9.55, 1.17, 0.31);
  label(s, "Southern Cross", 0, 5.81, -1.82, 9.39, 1.09, "rgb(29,45,67)", "white");
  for (const x of [-4.38, 4.38]) line(s, steel, [x, 6, -2], [x, roof(x, -2), -2], 0.09);
}
