import * as T from "three";
import { GLASS, METAL, PAINT, type Kit, pi, randoms } from "./model";

// A modern three-section Melbourne tram, modelled from photographs of the
// E class: 33 m long, five double doors a side and a low, level floor.
// Origin: centre of the middle doorway, at the door sill. The cabin is towards +z.
const wide = 3.2,
  half = 16.7,
  joint = 5.55,
  doorways = [-10.2, -7, 0, 7, 10.2];
const white = PAINT | 0xf1f2ee,
  cream = 0xe9e6dc,
  yellow = 0xf0b51a,
  door = PAINT | 0xdfe01f,
  ink = PAINT | 0x14181b,
  pane = GLASS | 0x20292d,
  grey = 0x6c7174;

function canvas(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const image = document.createElement("canvas");
  image.width = w;
  image.height = h;
  paint(image.getContext("2d")!);
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
const greens = [
  "rgb(20,74,52)", "rgb(38,112,60)", "rgb(74,160,66)", "rgb(116,190,72)", "rgb(47,138,72)", "rgb(16,92,64)",
];

// Faceted green panels: jittered triangles with pale seams.
function facets() {
  return canvas(1024, 256, (c) => {
    const rng = randoms(91),
      cols = 9,
      rows = 2;
    const points = [...Array((cols + 1) * (rows + 1))].map((_, n) => {
      const i = n % (cols + 1),
        j = Math.floor(n / (cols + 1));
      return [
        ((i + (i % cols ? rng() - 0.5 : 0) * 0.8) / cols) * 1024,
        ((j + (j % rows ? rng() - 0.5 : 0) * 0.7) / rows) * 256,
      ];
    });
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i,
          quad = [a, a + 1, a + cols + 2, a + cols + 1];
        const cut = (i + j) % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]];
        for (const t of cut) {
          c.beginPath();
          for (const n of t) c.lineTo(points[quad[n]][0], points[quad[n]][1]);
          c.closePath();
          c.fillStyle = greens[Math.floor(rng() * greens.length)];
          c.fill();
          c.strokeStyle = "rgba(226,244,206,.75)";
          c.lineWidth = 1.6;
          c.stroke();
        }
      }
  });
}

// Seat cloth: green (and orange for priority seats) with beaded lines and
// long black and yellow curves, after the fabric in the photographs.
function cloth() {
  return canvas(1024, 512, (c) => {
    const rng = randoms(388);
    for (const [i, base] of ["rgb(52,112,56)", "rgb(196,72,28)"].entries()) {
      c.save();
      c.beginPath();
      c.rect(i * 512, 0, 512, 512);
      c.clip();
      c.translate(i * 512, 0);
      c.fillStyle = base;
      c.fillRect(0, 0, 512, 512);
      for (let j = 0; j < 26; j++) {
        c.fillStyle = i ? "rgba(120,28,10,.28)" : "rgba(24,70,36,.3)";
        c.beginPath();
        c.ellipse(rng() * 512, rng() * 512, 20 + rng() * 50, 12 + rng() * 24, rng() * 3, 0, 7);
        c.fill();
      }
      c.lineCap = "round";
      const curve = (colour: string, width: number, dash: number[], bow: number) => {
        const x = rng() * 560 - 40,
          y = rng() * 560 - 40,
          a = rng() * 7,
          l = 160 + rng() * 190;
        c.strokeStyle = colour;
        c.lineWidth = width;
        c.setLineDash(dash);
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(
          x + Math.cos(a + bow) * l * 0.6,
          y + Math.sin(a + bow) * l * 0.6,
          x + Math.cos(a) * l,
          y + Math.sin(a) * l,
        );
        c.stroke();
      };
      for (let j = 0; j < 20; j++) curve("rgba(12,20,14,.92)", 8, [0.1, 15], 0.8);
      for (let j = 0; j < 15; j++) curve("rgb(231,205,62)", 5, [0.1, 12], 0.7);
      for (let j = 0; j < 13; j++) curve("rgba(10,16,12,.95)", 7, [], 0.9);
      for (let j = 0; j < 9; j++) curve("rgb(229,190,40)", 5, [], 0.6);
      for (let j = 0; j < 16000; j++) {
        c.fillStyle = j % 2 ? "rgba(255,255,235,.1)" : "rgba(0,0,0,.13)";
        c.fillRect(512 * rng(), 512 * rng(), 1, 3);
      }
      c.restore();
    }
  });
}

// The cab: a loft from the last pillar to the bumper, painted by one texture.
function face() {
  return canvas(1024, 1024, (c) => {
    // u runs around the front from one flank to the other, v from skirt to roof.
    c.fillStyle = "rgb(240,241,238)";
    c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "rgb(62,66,69)";
    c.fillRect(0, 960, 1024, 64);
    c.fillStyle = "rgb(222,226,40)";
    c.fillRect(0, 800, 1024, 40);
    c.fillStyle = "rgb(14,17,20)";
    c.beginPath();
    c.moveTo(0, 690);
    c.lineTo(190, 690);
    c.quadraticCurveTo(300, 780, 512, 784);
    c.quadraticCurveTo(724, 780, 834, 690);
    c.lineTo(1024, 690);
    c.lineTo(1024, 60);
    c.lineTo(0, 60);
    c.fill();
    const screen = c.createLinearGradient(0, 200, 0, 700);
    screen.addColorStop(0, "rgb(62,82,92)");
    screen.addColorStop(1, "rgb(28,36,41)");
    c.fillStyle = screen;
    c.beginPath();
    c.moveTo(316, 236);
    c.lineTo(708, 236);
    c.lineTo(752, 640);
    c.quadraticCurveTo(512, 716, 272, 640);
    c.fill();
    c.fillStyle = "rgb(43,55,61)";
    for (const x of [24, 860]) c.fillRect(x, 250, 140, 390);
    // Lamp clusters follow the windscreen pillars.
    for (const s of [-1, 1])
      for (let j = 0; j < 13; j++)
        for (let i = 0; i < 3; i++) {
          c.fillStyle = j > 8 ? "rgb(255,250,232)" : "rgb(176,188,192)";
          c.beginPath();
          c.arc(512 + s * (216 + j * 5 + i * 17), 300 + j * 29, 6.5, 0, 7);
          c.fill();
        }
    c.strokeStyle = "rgb(8,10,12)";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(512, 690);
    c.lineTo(420, 470);
    c.stroke();
  });
}
// Side view of the front: how far it reaches at each height, in metres.
const rake = [
  [0.14, -0.3],
  [0.34, -0.06],
  [0.62, 0],
  [0.95, -0.02],
  [1.2, -0.1],
  [1.7, -0.36],
  [2.2, -0.7],
  [2.6, -1.02],
  [2.86, -1.4],
];
function cab(end: number) {
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = [],
    around = 24;
  rake.forEach(([y, back], j) => {
    for (let i = 0; i <= around; i++) {
      const u = i / around,
        turn = (u - 0.5) * 2,
        side = Math.sign(turn) * Math.min(1, Math.abs(turn) * 1.5);
      // Straight flanks, then a rounded corner and a gently bowed front.
      const flank = Math.max(0, Math.abs(turn) * 1.5 - 1) / 0.5;
      const x = half + (back - 0.62 * Math.abs(side) ** 3) * (1 - flank) + flank * (14.75 - half) - 0.62 * flank * (1 - flank);
      const tuck = j > 6 ? (j - 6) * 0.07 : 0;
      position.push(x * end, y, wide / 2 + side * end * (wide / 2 + 0.03 - tuck));
      uv.push(u, (y - 0.1) / 2.8);
    }
  });
  for (let j = 0; j < rake.length - 1; j++)
    for (let i = 0; i < around; i++) {
      const a = j * (around + 1) + i,
        b = a + around + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}
function plane(k: Kit, p: T.Group, material: T.Material, x: number, y: number, z: number, w: number, h: number, ry = 0, rx = 0) {
  const mesh = k.surface(p, new T.PlaneGeometry(w, h), material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, 0, "YXZ");
  return mesh;
}

// Body, roof and ends. `clear` leaves the windows open for a tram you ride in.
function body(k: Kit, car: T.Group, clear: boolean, signs: T.Material) {
  const { box, part, line } = k;
  const green = new T.MeshStandardMaterial({ map: facets(), roughness: 0.28 });
  const front = new T.MeshStandardMaterial({ map: face(), roughness: 0.16, metalness: 0.1, side: T.DoubleSide });
  for (const end of [-1, 1]) {
    const mesh = k.surface(car, cab(end), front);
    mesh.castShadow = true;
    plane(k, car, signs, end * (half - 0.84), 2.44, wide / 2, 1.75, 0.24, (end * pi) / 2, -0.62);
    for (const z of [0.42, wide - 0.42]) part(car, "pill", ink, end * (half - 0.4), 0.52, z, 0.2, 0.13, 0.3);
  }
  // Windows on each side, as [from, to] between doors, joints and cabs.
  const openings = [
    [-14.6, -12.8],
    [-12.72, -10.98],
    [-9.42, -7.78],
    [-5.1, -3.4],
    [-3.32, -0.98],
    [0.98, 3.32],
    [3.4, 5.1],
    [7.78, 9.42],
    [10.98, 12.72],
    [12.8, 14.6],
  ];
  for (const [side, out] of [
    [0, -1],
    [wide, 1],
  ]) {
    const z = side;
    for (const [from, to] of [
      [-14.75, -6],
      [-5.15, 5.15],
      [6, 14.75],
    ]) {
      const mid = (from + to) / 2,
        length = to - from,
        outer = from < -5.2 || from > 5.2;
      // Cant rail and roof edge
      box(car, outer ? PAINT | 0x3f9a4a : white, mid, 2.63, z, length, 0.5, 0.1);
      if (outer) plane(k, car, green, mid, 2.6, z + out * 0.056, length, 0.44, out > 0 ? 0 : pi);
      part(car, "pill", white, mid, 2.86, z - out * 0.12, 0.34, length, 0.34, 0, 0, pi / 2);
      box(car, ink, mid, 2.33, z, length, 0.12, 0.11);
      // Panels under the windows, broken by the doors
      let edge = from;
      for (const d of [...doorways.filter((n) => n > from && n < to), null]) {
        const stop = d === null ? to : d - 0.74,
          w = stop - edge,
          m = (stop + edge) / 2;
        if (w > 0.05) {
          box(car, white, m, 0.6, z, w, 0.72, 0.1);
          if (outer) plane(k, car, green, m, 0.6, z + out * 0.056, w, 0.7, out > 0 ? 0 : pi);
          box(car, PAINT | 0x4d5254, m, 0.13, z + out * 0.02, w, 0.24, 0.1);
          box(car, ink, m, 0.99, z, w, 0.08, 0.11);
        }
        if (d !== null) edge = d + 0.74;
      }
    }
    for (const [from, to] of openings) {
      for (const x of [from, to]) box(car, ink, x, 1.66, z, 0.1, 1.38, 0.1);
      box(car, ink, (from + to) / 2, 2.0, z, to - from, 0.045, 0.07);
      if (!clear) box(car, pane, (from + to) / 2, 1.66, z - out * 0.03, to - from, 1.32, 0.03);
    }
    for (const x of [-5.1, 5.1, -6.1, 6.1, -14.68, 14.68]) box(car, ink, x, 1.66, z, 0.16, 1.4, 0.1);
    // Flexible joints
    for (const e of [-1, 1])
      for (let i = 0; i < 6; i++)
        box(car, i % 2 ? 0x2a2c2e : 0x3b3e40, e * (joint - 0.35 + i * 0.14), 1.5, z - out * (i % 2 ? 0.06 : 0.02), 0.1, 2.72, 0.12);
    // Bogie covers
    for (const x of [-12.4, -4.2, 4.2, 12.4]) box(car, PAINT | 0x5c6163, x, 0.3, z + out * 0.05, 2.5, 0.34, 0.05);
  }
  // Roof, equipment and pantograph
  for (const [x, w] of [
    [-10.4, 8.8],
    [0, 10.3],
    [10.4, 8.8],
  ]) {
    box(car, white, x, 2.94, wide / 2, w, 0.1, wide - 0.26);
    box(car, PAINT | 0xd5d8d6, x + w * 0.12, 3.12, wide / 2, w * 0.52, 0.3, 2);
    box(car, 0x74797b, x - w * 0.3, 3.08, wide / 2, w * 0.2, 0.22, 1.7);
  }
  for (const e of [-1, 1]) box(car, 0x2a2c2e, e * joint, 2.88, wide / 2, 0.84, 0.08, wide - 0.2);
  for (const z of [1.1, 2.1]) {
    line(car, ink, [-2.8, 3.02, z], [-4, 3.8, z], 0.05);
    line(car, ink, [-4, 3.8, z], [-2.9, 4.78, z], 0.04);
  }
  box(car, METAL | 0x8b9093, -2.9, 4.8, wide / 2, 0.24, 0.05, 1.7);
  if (!clear) box(car, 0x1b2023, 0, 1.6, wide / 2, 28.8, 2.2, wide - 0.16);
}
function leaf(k: Kit, p: T.Group, x: number, z: number, clear: boolean, out: number, hinge: number) {
  const w = 0.735;
  const box = (g: T.Group, c: number, bx: number, y: number, bz: number, bw: number, h: number, d: number, lit = false) =>
    k.box(g, c, bx, y, z + bz, bw, h, d, lit);
  for (const s of [-1, 1]) box(p, door, x + (s * (w - 0.09)) / 2, 1.2, 0, 0.09, 2.3, 0.07);
  for (const [y, h] of [
    [0.13, 0.17],
    [2.28, 0.16],
    [0.62, 0.05],
  ])
    box(p, door, x, y, 0, w, h, 0.07);
  if (!clear) box(p, pane, x, 1.2, -out * 0.015, w - 0.16, 2.14, 0.02);
  // Push button by the closing edge
  box(p, ink, x - hinge * 0.31, 1.06, out * 0.045, 0.085, 0.2, 0.025);
  box(p, 0x7de05a, x - hinge * 0.31, 1.08, out * 0.06, 0.05, 0.05, 0.015, true);
}
function destination() {
  const image = document.createElement("canvas");
  image.width = 1024;
  image.height = 128;
  const c = image.getContext("2d")!,
    map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  let shown = "";
  const write = (text: string) => {
    if (text === shown) return;
    shown = text;
    c.fillStyle = "rgb(12,13,14)";
    c.fillRect(0, 0, 1024, 128);
    c.fillStyle = "rgb(255,150,36)";
    c.font = "bold 88px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text.toUpperCase(), 512, 68, 960);
    // Break the letters into rows of lamps.
    c.fillStyle = "rgba(12,13,14,.55)";
    for (let i = 0; i < 1024; i += 6) c.fillRect(i, 0, 1.6, 128);
    for (let i = 0; i < 128; i += 6) c.fillRect(0, i, 1024, 1.6);
    map.needsUpdate = true;
  };
  return { write, material: new T.MeshBasicMaterial({ map, toneMapped: false }) };
}

function interior(k: Kit, car: T.Group, signs: T.Material) {
  const { box, part, line, label } = k,
    middle = wide / 2,
    sit = k.crowd.people(64);
  const seats = { vertices: [] as number[], uv: [] as number[] };
  // One double bench: moulded shell, upholstered back and squab, grey plinth.
  function bench(x: number, side: number, f: number, priority: boolean) {
    const z = middle + side * 1.05,
      w = 0.92;
    const outline = [
      [0.5, 0.5],
      [0.44, 0.545],
      [0.12, 0.52],
      [0.05, 0.6],
      [0.0, 0.85],
      [-0.035, 1.08],
      [-0.075, 1.15],
    ];
    for (let i = 0; i < outline.length - 1; i++)
      for (let j = 0; j < 6; j++)
        for (const [a, b] of f > 0 ? [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) {
          const s = (j + a) / 6 - 0.5,
            [dx, y] = outline[i + b];
          // Round the shoulders and dish each of the two places slightly.
          const shoulder = i + b > 4 ? Math.max(0, Math.abs(s) - 0.36) ** 2 * 5 : 0;
          const dish = 0.018 * Math.cos((s + 0.25) * 4 * pi);
          seats.vertices.push(x + (dx - (i + b > 2 ? dish : 0)) * f, y - shoulder - (i + b < 3 ? dish : 0), z + s * w);
          seats.uv.push(((priority ? 1 : 0) + 0.01 + (s + 0.5) * 0.98) / 2, 0.02 + ((i + b) / (outline.length - 1)) * 0.96);
        }
    part(car, "box", white, x - 0.085 * f, 0.86, z, 0.07, 0.68, w + 0.05, 0, 0, 0.1 * f);
    part(car, "pill", white, x - 0.118 * f, 1.17, z, 0.09, w + 0.07, 0.09, pi / 2);
    for (const s of [-1, 1]) {
      part(car, "pill", white, x - 0.02 * f, 0.84, z + s * (w / 2 + 0.018), 0.13, 0.72, 0.05, 0, 0, 0.1 * f);
      box(car, white, x + 0.23 * f, 0.47, z + s * (w / 2 + 0.01), 0.5, 0.09, 0.035);
    }
    box(car, white, x + 0.22 * f, 0.45, z, 0.54, 0.08, w);
    box(car, 0x8d9194, x + 0.17 * f, 0.22, z, 0.42, 0.44, w - 0.06);
    box(car, yellow, x + 0.17 * f, 0.03, middle + side * 0.585, 0.44, 0.045, 0.02);
    // Bowed yellow pole from the aisle shoulder to the ceiling rail
    const zp = middle + side * 0.58,
      px = x - 0.1 * f;
    part(car, "column", grey, px, 1.13, zp, 0.075, 0.12, 0.075);
    const bow = [0, 0.2, 0.42, 0.65, 0.85, 1].map((n) => [
      px - f * 0.13 * Math.sin(n * pi),
      1.16 + n * 1.17,
      zp + side * (0.1 * n * n),
    ]);
    for (let i = 0; i < 5; i++) line(car, yellow, bow[i], bow[i + 1], 0.036);
    // Grab handle by the window
    const zw = middle + side * 1.46;
    line(car, yellow, [px, 1.15, zw], [px, 1.62, zw], 0.032);
    line(car, yellow, [px, 1.62, zw], [px + f * 0.02, 1.68, zw + side * 0.1], 0.032);
  }
  const bays = [
    [1.42, 3.2],
    [3.42, 5.02],
    [7.86, 9.34],
    [11.02, 12.6],
    [12.82, 14.36],
  ];
  for (const e of [-1, 1])
    for (const side of [-1, 1])
      for (const [n, [a, b]] of bays.entries()) {
        bench(e * (a + 0.12), side, e, (n === 0 && side !== e) || n === 2);
        bench(e * (b - 0.02), side, -e, false);
        if ((n * 3 + side + e * 2) % 4 === 0 || n === 1) {
          const forward = (n + side) % 2 === 0;
          const x = forward ? e * (a + 0.36) : e * (b - 0.26);
          sit(car, x, 0.03, middle + side * (n % 2 ? 1.27 : 0.86), (forward ? -e : e) * (pi / 2), n % 3 === 1 ? "read" : "sit", { level: 0 });
        }
      }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(seats.vertices, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(seats.uv, 2));
  geo.computeVertexNormals();
  k.surface(car, geo, new T.MeshStandardMaterial({ map: cloth(), side: T.DoubleSide, roughness: 0.95 })).receiveShadow = true;

  // Floor, joints and vestibules
  box(car, 0x85827c, 0, -0.05, middle, 29.6, 0.1, wide);
  for (const d of doorways) for (const z of [0.1, wide - 0.1]) box(car, yellow, d, 0.004, z, 1.5, 0.012, 0.13);
  for (const e of [-1, 1]) {
    part(car, "column", 0x5d5c59, e * joint, 0.002, middle, 1.5, 0.012, 1.5);
    for (const s of [-1, 1]) {
      box(car, 0x33363a, e * joint, 1.3, middle + s * (middle - 0.2), 0.72, 2.6, 0.12);
      box(car, 0x24272a, e * (joint - 0.4), 1.25, middle + s * 1.27, 0.07, 2.5, 0.42);
      box(car, 0x24272a, e * (joint + 0.4), 1.25, middle + s * 1.27, 0.07, 2.5, 0.42);
    }
    for (const x of [joint - 0.4, joint + 0.4]) box(car, 0x24272a, e * x, 2.47, middle, 0.07, 0.26, wide - 0.3);
    box(car, 0x33363a, e * joint, 2.52, middle, 0.74, 0.1, wide - 0.4);
    // Driver's bulkhead
    box(car, cream, e * 14.72, 1.3, middle, 0.06, 2.6, wide - 0.1);
    box(car, pane, e * 14.67, 1.6, middle, 0.03, 1.1, 1.1);
    // Next-stop display above the joint
    box(car, ink, e * 4.9, 2.27, middle, 0.1, 0.3, 1.36);
    box(car, yellow, e * 4.845, 2.38, middle, 0.012, 0.07, 1.3);
    plane(k, car, signs, e * 4.84, 2.23, middle, 1.28, 0.16, (-e * pi) / 2);
    label(car, "PLEASE HOLD ON", e * 4.836, 2.38, middle, 0.8, 0.06, "rgb(240,181,26)", "rgb(20,22,24)").rotation.y = (-e * pi) / 2;
  }
  // Ceiling: centre panels, dark slots, light strips and sloping side panels
  for (const [mid, length] of [
    [-10.35, 8.7],
    [0, 10.3],
    [10.35, 8.7],
  ]) {
    box(car, 0xf0efea, mid, 2.62, middle, length, 0.04, 1.16);
    for (const s of [-1, 1]) {
      for (const [z, w] of [
        [0.6, 0.02],
        [0.645, 0.02],
        [0.69, 0.02],
      ])
        box(car, 0x565a5c, mid, 2.6, middle + s * z, length, 0.05, w);
      box(car, 0xe4e3dd, mid, 2.63, middle + s * 0.9, length, 0.04, 0.42);
      const lamps = Math.round(length / 1.75);
      for (let i = 0; i < lamps; i++)
        box(car, 0xfff6de, mid + (i - (lamps - 1) / 2) * 1.75, 2.604, middle + s * 0.83, 1.28, 0.03, 0.15, true);
      part(car, "box", 0xeceae3, mid, 2.47, middle + s * 1.33, length, 0.03, 0.5, s * 0.72);
      line(car, yellow, [mid - length / 2, 2.34, middle + s * 0.68], [mid + length / 2, 2.34, middle + s * 0.68], 0.034);
      for (let i = 0; i < length - 1; i += 1.72) {
        const x = mid - length / 2 + 0.8 + i;
        line(car, yellow, [x, 2.34, middle + s * 0.68], [x, 2.62, middle + s * 0.72], 0.028);
        // Map and notice frames
        part(car, "box", 0xf8f8f4, x + 0.3, 2.448, middle + s * 1.312, 0.72, 0.012, 0.3, s * 0.72);
        part(car, "box", i % 3 < 1.6 ? 0x5fae45 : 0x2c7aa8, x + 0.03, 2.44, middle + s * 1.306, 0.14, 0.012, 0.28, s * 0.72);
        for (const n of [-0.06, 0, 0.06])
          part(car, "box", 0xa4aaa8, x + 0.38, 2.44 - n * 0.66, middle + s * (1.306 + n * 0.75), 0.42, 0.012, 0.018, s * 0.72);
      }
      // Lining between and below the windows
      for (const x of [-14.6, -12.76, -10.95, -9.45, -7.75, -5.1, -3.36, -0.95, 0.95, 3.36, 5.1, 7.75, 9.45, 10.95, 12.76, 14.6])
        if (Math.abs(x - mid) < length / 2 + 0.1) {
          box(car, cream, x, 1.35, middle + s * (middle - 0.09), 0.17, 2.1, 0.08);
          if (Math.abs(x) > 1 && Math.abs(x) < 5) box(car, 0xf7f6f0, x, 1.66, middle + s * (middle - 0.135), 0.13, 0.5, 0.012);
        }
      for (const [from, to] of [
        [0.95, 5.1],
        [6.1, 6.25],
        [7.75, 9.45],
        [10.95, 14.7],
      ])
        for (const e of [-1, 1]) {
          const m = (e * (from + to)) / 2;
          if (Math.abs(m - mid) < length / 2) box(car, cream, m, 0.52, middle + s * (middle - 0.08), to - from, 0.98, 0.07);
        }
    }
  }
  for (const d of doorways) {
    for (const s of [-1, 1]) {
      // Door screens, readers and straps
      for (const e of [-1, 1]) {
        const x = d + e * 0.86,
          z = middle + s * 1.12;
        line(car, yellow, [x, 0.02, z], [x, 2.36, middle + s * 1.05], 0.036);
        if ((e + s + (d ? 0 : 2)) % 4 !== 0) {
          box(car, 0x2b2f33, x, 1.13, z - s * 0.07, 0.17, 0.29, 0.1);
          box(car, 0x9ccc3c, x, 1.13, z - s * 0.122, 0.15, 0.25, 0.006);
          box(car, 0x15324a, x, 1.18, z - s * 0.127, 0.11, 0.09, 0.006, true);
          part(car, "column", 0xf4f6f2, x, 1.065, z - s * 0.128, 0.085, 0.006, 0.085, pi / 2);
        }
        box(car, 0xc93224, x, 1.45, z - s * 0.03, 0.05, 0.07, 0.05);
      }
      for (const i of [-1, 0, 1]) {
        const x = d + i * 0.36 + 0.28,
          z = middle + s * 0.68;
        line(car, 0x202326, [x, 2.34, z], [x, 2.16, z], 0.02);
        part(car, "loop", yellow, x, 2.08, z, 0.17, 0.17, 0.2, 0, pi / 2);
      }
    }
    // Three-stemmed centre pole
    const z = middle + 0.42,
      x = d + 0.3;
    line(car, yellow, [x, 0, z], [x, 0.95, z], 0.04);
    line(car, yellow, [x, 1.95, z], [x, 2.62, z], 0.04);
    for (const a of [0.4, 2.5, 4.6]) {
      const bx = x + Math.cos(a) * 0.075,
        bz = z + Math.sin(a) * 0.075;
      line(car, yellow, [x, 0.92, z], [bx, 1.14, bz], 0.028);
      line(car, yellow, [bx, 1.14, bz], [bx, 1.76, bz], 0.028);
      line(car, yellow, [bx, 1.76, bz], [x, 1.98, z], 0.028);
    }
  }
}

export function vehicle(k: Kit, root: T.Object3D) {
  const car = k.group(root),
    signs = destination(),
    leaves: { leaf: T.Group; side: number }[] = [];
  body(k, car, true, signs.material);
  interior(k, car, signs.material);
  const glass = new T.MeshStandardMaterial({
    color: 0xa9bab8,
    transparent: true,
    opacity: 0.13,
    roughness: 0.04,
    depthWrite: false,
    side: T.DoubleSide,
  });
  for (const z of [0, wide])
    for (const [from, to] of [
      [-14.6, -0.95],
      [0.95, 14.6],
    ])
      plane(k, car, glass, (from + to) / 2, 1.66, z, to - from, 1.36);
  for (const d of doorways)
    for (const s of [-1, 1]) {
      leaf(k, car, d + s * 0.37, wide, true, 1, s);
      if (d !== 0) leaf(k, car, d + s * 0.37, 0, true, -1, s);
      else {
        const near = k.group(car);
        leaves.push({ leaf: near, side: s });
        leaf(k, near, 0, 0, true, -1, s);
      }
    }
  // Destination by the open door
  k.box(car, ink, 0, 2.42, -0.04, 1.6, 0.26, 0.05);
  plane(k, car, signs.material, 0, 2.42, -0.07, 1.5, 0.19, pi);
  return {
    group: car,
    sign: signs.write,
    // The leaves plug outwards, then slide along the body.
    open(v: number) {
      const plug = Math.min(1, v * 5);
      for (const { leaf: near, side } of leaves)
        near.position.set(side * (0.37 + Math.max(0, v - 0.12) * 0.85), 0, -0.1 * plug);
    },
  };
}

// A passing tram, seen only from outside.
export function tram(k: Kit, root: T.Group, name: string, x: number, z: number, turn = 0) {
  const car = k.group(root, x, 0.12, z),
    signs = destination();
  car.rotation.y = turn;
  signs.write(name);
  body(k, car, false, signs.material);
  for (const d of doorways)
    for (const [z2, out] of [
      [0, -1],
      [wide, 1],
    ])
      for (const s of [-1, 1]) leaf(k, car, d + s * 0.37, z2, false, out, s);
  return car;
}
