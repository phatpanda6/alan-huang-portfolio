import * as T from "three";
import { BRICK, GLASS, METAL, PAVE, STONE, type Kit, pi, randoms } from "./model";
import { tram } from "./carriage";

// Flinders Street Station from the corner of Flinders and Swanston streets,
// drawn from photographs. The entrance cuts the corner at 45 degrees, with the
// brick wing along Flinders Street on the right and the low shops on the left.
const render = 0xddb473,
  trim = 0xeecb90,
  brick = BRICK | 0x8f4030,
  granite = STONE | 0x85898c,
  iron = 0x23302d,
  dark = 0x4a443d,
  pane = GLASS | 0x2a3338;
const ashlar = STONE | render;

function copper() {
  const image = document.createElement("canvas");
  image.width = 2048;
  image.height = 512;
  const c = image.getContext("2d")!,
    rng = randoms(1910),
    ribs = 32,
    w = image.width / ribs;
  c.fillStyle = "rgb(126,104,84)";
  c.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < ribs; i++) {
    // Each bay has weathered from brown to verdigris along its edges and foot.
    const shade = c.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    shade.addColorStop(0, "rgba(126,164,140,.95)");
    shade.addColorStop(0.24, "rgba(122,140,118,.35)");
    shade.addColorStop(0.7, "rgba(120,130,108,.25)");
    shade.addColorStop(1, "rgba(118,158,134,.95)");
    c.fillStyle = shade;
    c.fillRect(i * w, 0, w, 512);
    for (let j = 0; j < 46; j++) {
      const long = 40 + rng() * 260;
      c.fillStyle = rng() < 0.6 ? "rgba(134,178,152,.2)" : "rgba(84,62,48,.2)";
      c.fillRect(i * w + rng() * w, rng() * 512, 1 + rng() * 5, long);
    }
    c.fillStyle = "rgb(150,182,158)";
    c.fillRect(i * w - 3, 0, 6, 512);
    c.fillStyle = "rgba(38,52,44,.55)";
    c.fillRect(i * w + 3, 0, 3, 512);
  }
  const foot = c.createLinearGradient(0, 330, 0, 512);
  foot.addColorStop(0, "rgba(118,160,136,0)");
  foot.addColorStop(1, "rgba(104,150,128,.9)");
  c.fillStyle = foot;
  c.fillRect(0, 330, 2048, 182);
  c.fillStyle = "rgba(40,54,46,.3)";
  for (const y of [120, 210, 300, 390, 470]) c.fillRect(0, y, 2048, 2);
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0.25 });
}

export function flinders(k: Kit, root: T.Group) {
  const { box, part, line, label, group, shape, surface } = k;
  const s = group(root, 1.5, 0, -17);
  s.rotation.y = -0.16;
  s.scale.setScalar(1.16);
  const patina = copper();
  const bell = new T.LatheGeometry(
    [
      [1.06, 0],
      [1.02, 0.05],
      [1, 0.12],
      [0.975, 0.28],
      [0.91, 0.47],
      [0.8, 0.65],
      [0.63, 0.81],
      [0.42, 0.92],
      [0.22, 0.98],
      [0.12, 1],
    ].map(([x, y]) => new T.Vector2(x, y)),
    64,
  );
  function dome(p: T.Group, x: number, y: number, z: number, r: number) {
    part(p, "column", ashlar, x, y - 0.25 * r, z, 2.14 * r, 0.5 * r, 2.14 * r);
    part(p, "column", trim, x, y, z, 2.26 * r, 0.07 * r, 2.26 * r);
    const skin = surface(p, bell, patina);
    skin.position.set(x, y + 0.03 * r, z);
    skin.scale.set(r, r * 0.95, r);
    skin.castShadow = skin.receiveShadow = true;
    // Iron balustrade around the foot, round windows, then the lantern
    const posts = Math.round(18 + r * 5);
    for (let i = 0; i < posts; i++) {
      const a = (i / posts) * 2 * pi;
      part(p, "rod", iron, x + 1.09 * r * Math.sin(a), y + 0.1 * r, z + 1.09 * r * Math.cos(a), 0.05, 0.15 * r, 0.05);
      for (const h of [0.1, 0.17])
        part(p, "box", iron, x + 1.09 * r * Math.sin(a), y + h * r, z + 1.09 * r * Math.cos(a), (2.2 * pi * 1.09 * r) / posts / 2, 0.05, 0.05, 0, a);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4,
        ox = Math.sin(a),
        oz = Math.cos(a);
      part(p, "ball", 0x6e8873, x + 0.93 * r * ox, y + 0.38 * r, z + 0.93 * r * oz, 0.22 * r, 0.26 * r, 0.26 * r, 0, a);
      part(p, "column", 0x1c2522, x + 1.045 * r * ox, y + 0.38 * r, z + 1.045 * r * oz, 0.13 * r, 0.04 * r, 0.13 * r, pi / 2, 0, -a);
    }
    part(p, "column", 0x4b5a50, x, y + 1.04 * r, z, 0.3 * r, 0.16 * r, 0.3 * r);
    for (let i = 0; i < 6; i++)
      part(p, "column", iron, x + 0.11 * r * Math.sin((i * pi) / 3), y + 1.2 * r, z + 0.11 * r * Math.cos((i * pi) / 3), 0.04 * r, 0.24 * r, 0.04 * r);
    part(p, "column", 0x4b5a50, x, y + 1.33 * r, z, 0.32 * r, 0.04 * r, 0.32 * r);
    part(p, "cap", 0x4b5a50, x, y + 1.34 * r, z, 0.27 * r, 0.3 * r, 0.27 * r);
    part(p, "cone", iron, x, y + 1.6 * r, z, 0.08 * r, 0.3 * r, 0.08 * r);
  }
  function clock(p: T.Group, x: number, y: number, z: number, d: number, hour: number, minute: number) {
    part(p, "column", iron, x, y, z, d, 0.12, d, pi / 2);
    part(p, "column", 0xf6edd2, x, y, z + 0.07, 0.86 * d, 0.03, 0.86 * d, pi / 2);
    for (const [turn, long, w] of [
      [(hour + minute / 60) / 12, 0.22, 0.07],
      [minute / 60, 0.34, 0.05],
    ]) {
      const a = turn * 2 * pi;
      line(p, 0x15181a, [x, y, z + 0.1], [x + long * d * Math.sin(a), y + long * d * Math.cos(a), z + 0.1], d * w);
    }
    if (d > 1)
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6;
        part(p, "box", 0x15181a, x + 0.36 * d * Math.sin(a), y + 0.36 * d * Math.cos(a), z + 0.09, 0.035 * d, 0.08 * d, 0.01, 0, 0, -a);
      }
  }
  // Half-round window or doorway with a moulded surround
  function archway(p: T.Group, x: number, y: number, z: number, r: number, glow = false) {
    part(p, "column", glow ? 0x3a2c1f : pane, x, y, z, 2 * r, 0.06, 2 * r, pi / 2);
    const stones = 13;
    for (let i = 0; i < stones; i++) {
      const a = ((i + 0.5) / stones) * pi;
      part(p, "box", i % 2 ? render : trim, x + (r + 0.2) * Math.cos(a), y + (r + 0.2) * Math.sin(a), z + 0.06, (pi * (r + 0.4)) / stones, 0.4, 0.22, 0, 0, a - pi / 2);
    }
    for (const a of [0.9, pi / 2, pi - 0.9]) line(p, trim, [x, y, z + 0.06], [x + r * Math.cos(a), y + r * Math.sin(a), z + 0.06], 0.07);
  }

  // --- Corner entrance -----------------------------------------------------
  const wall = new T.Shape();
  wall.moveTo(-6, 0).lineTo(6, 0).lineTo(6, 12).lineTo(-6, 12).closePath();
  const hole = new T.Path();
  hole.moveTo(-4, 0).lineTo(4, 0).lineTo(4, 3.4).absarc(0, 3.4, 4, 0, pi, false).lineTo(-4, 0);
  const gallery = new T.Path();
  gallery.moveTo(-4, 8.95).lineTo(-4, 10.95).lineTo(4, 10.95).lineTo(4, 8.95).closePath();
  wall.holes.push(hole, gallery);
  const cut = new T.ExtrudeGeometry(wall, { depth: 1.1, bevelEnabled: false, curveSegments: 32 }).translate(0, 0, -1.1);
  shape(s, ashlar, cut);
  // Vestibule behind the arch: dark, with lit concourse beyond
  box(s, 0x2a231c, 0, 4, -7.5, 9.4, 8, 0.2);
  for (const x of [-4.6, 4.6]) box(s, ashlar, x, 4, -4.3, 0.4, 8, 6.4);
  box(s, 0x453a2d, 0, 7.6, -4.3, 9.4, 0.2, 6.4);
  for (const x of [-2.6, 0, 2.6]) {
    box(s, 0xffd9a0, x, 2.7, -7.35, 1.9, 1.9, 0.06, true);
    box(s, 0xffe9c8, x, 3.9, -4.4, 0.5, 0.05, 3.4, true);
    for (const dx of [-0.5, 0.5]) box(s, iron, x + dx, 2.7, -7.3, 0.07, 1.9, 0.06);
  }
  for (let i = 0; i < 6; i++) box(s, STONE | 0x9a978f, 0, 0.08 + i * 0.15, 1.6 - i * 0.42, 8.6 - (i > 2 ? 0.7 : 0), 0.16, 0.44);
  box(s, STONE | 0x8f8c85, 0, 0.45, -4, 8, 0.9, 6);
  for (const x of [-1.35, 1.35]) line(s, METAL | 0x9b8a55, [x, 1, 1.5], [x, 1.9, -0.6], 0.06);
  // Leaded fanlight, name, indicator clocks and boards
  part(s, "column", GLASS | 0x26302f, 0, 3.4, -0.72, 7.98, 0.06, 7.98, pi / 2);
  box(s, 0x1a211f, 0, 2.62, -0.66, 7.98, 1.56, 0.2);
  for (let j = -7; j <= 7; j++) {
    const x = j * 0.52,
      h = Math.sqrt(16 - x * x);
    box(s, j % 3 === 0 ? 0xc99f52 : 0x6b5d3d, x, 3.4 + h / 2, -0.62, j % 3 === 0 ? 0.1 : 0.04, h, 0.1);
  }
  for (const y of [4.4, 5.4, 6.4]) box(s, 0x6b5d3d, 0, y, -0.62, 2 * Math.sqrt(16 - (y - 3.4) ** 2), 0.045, 0.08);
  box(s, 0xb88f49, 0, 3.72, -0.56, 7.96, 0.05, 0.14);
  label(s, "FLINDERS   STREET   STATION", 0, 3.4, -0.52, 7, 0.5, "rgb(28,34,32)", "rgb(236,200,120)");
  for (let j = 0; j < 9; j++) {
    const x = (j - 4) * 0.84;
    clock(s, x, 2.86, -0.5, 0.56, (j * 5) % 12, (j * 17) % 60);
    box(s, 0xe5bd3e, x, 2.36, -0.52, 0.78, 0.3, 0.08);
    for (const y of [2.42, 2.31]) box(s, 0x3b3420, x, y, -0.475, 0.56, 0.025, 0.01);
  }
  box(s, 0x2f5140, 0, 2.1, -0.54, 7.96, 0.12, 0.24);
  for (const x of [-2.7, 0, 2.7]) part(s, "column", 0x2f5140, x, 1.4, -0.6, 0.13, 1.5, 0.13);
  // Voussoirs and hood
  for (let j = 0; j < 27; j++) {
    const a = ((j + 0.5) * pi) / 27;
    part(s, "box", j % 2 ? render : 0xe3bd80, 4.5 * Math.cos(a), 3.4 + 4.5 * Math.sin(a), 0.1, 0.54, 0.96, 0.32, 0, 0, a - pi / 2);
    part(s, "box", trim, 5.06 * Math.cos(a), 3.4 + 5.06 * Math.sin(a), 0.16, 0.62, 0.16, 0.42, 0, 0, a - pi / 2);
  }
  box(s, trim, 0, 7.95, 0.3, 0.8, 1.35, 0.5);
  for (const x of [-4.35, 4.35]) {
    // Cartouches in the spandrels
    part(s, "ball", trim, x, 7.35, 0.1, 1.1, 1.35, 0.42);
    part(s, "ball", render, x, 7.35, 0.24, 0.66, 0.86, 0.36);
    for (const a of [0.5, 2.6, 3.7, 5.7]) part(s, "loop", trim, x + 0.62 * Math.cos(a), 7.35 + 0.72 * Math.sin(a), 0.1, 0.55, 0.55, 0.5);
    // Pylons on granite bases
    const p = Math.sign(x) * 5.45;
    box(s, granite, p, 0.75, 0.22, 1.7, 1.5, 1.2);
    box(s, ashlar, p, 6.35, 0.18, 1.42, 9.8, 1);
    for (let y = 1.75; y < 10.3; y += 0.62) box(s, 0xc99c5d, p, y, 0.18, 1.45, 0.045, 1.03);
    for (const [y, w, h] of [
      [1.6, 1.66, 0.2],
      [10.35, 1.62, 0.22],
      [11.35, 1.7, 0.3],
    ])
      box(s, trim, p, y, 0.2, w, h, 1.2);
    part(s, "ball", trim, p, 10.85, 0.66, 0.9, 0.66, 0.4);
    for (const dx of [-0.42, 0.42]) part(s, "loop", trim, p + dx, 11, 0.62, 0.42, 0.42, 0.6);
  }
  // Upper gallery: dark granite columns before five windows
  box(s, 0x1f2426, 0, 9.95, -1.02, 8, 2, 0.1);
  for (let i = -2; i <= 2; i++) {
    box(s, pane, i * 1.55, 9.95, -0.9, 1, 1.7, 0.06);
    box(s, 0xd9d2c0, i * 1.55, 10.02, -0.86, 1, 0.05, 0.05);
    for (const dx of [-0.52, 0.52]) box(s, 0xd9d2c0, i * 1.55 + dx, 9.95, -0.86, 0.06, 1.7, 0.06);
  }
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.55;
    part(s, "column", dark, x, 9.92, -0.24, 0.36, 1.7, 0.36);
    box(s, dark, x, 10.84, -0.24, 0.52, 0.2, 0.5);
    box(s, dark, x, 9.04, -0.24, 0.48, 0.16, 0.48);
  }
  for (const [y, h, d] of [
    [8.55, 0.2, 0.3],
    [8.82, 0.14, 0.46],
    [11.1, 0.18, 0.3],
    [11.62, 0.2, 0.5],
    [12.02, 0.26, 0.95],
    [12.26, 0.18, 1.2],
  ])
    box(s, trim, 0, y, d / 2 - 0.1, 11.9 + d, h, d);
  for (let i = -21; i <= 21; i++) box(s, trim, i * 0.29, 11.82, 0.56, 0.14, 0.2, 0.34);
  // Pediment with the main clock
  const gable = new T.Shape();
  gable.moveTo(-6.3, 0).lineTo(6.3, 0).lineTo(0, 3.1).closePath();
  shape(s, ashlar, new T.ExtrudeGeometry(gable, { depth: 0.9, bevelEnabled: false }).translate(0, 12.35, -0.75));
  for (const side of [-1, 1]) {
    for (const [lift, d, z] of [
      [0.12, 0.26, 0.4],
      [0.36, 0.3, 0.62],
    ]) {
      const a = side * -Math.atan2(3.1, 6.3);
      part(s, "box", trim, side * 3.25, 13.95 + lift, z - 0.4, 7.3, d, 1.3 + z * 0.4, 0, 0, a);
    }
    for (let i = 0; i < 15; i++) {
      const u = (i + 0.7) / 15.5;
      part(s, "box", trim, side * 6.3 * (1 - u), 12.36 + 3.1 * u - 0.02, 0.42, 0.14, 0.18, 0.4, 0, 0, side * -0.457);
    }
    part(s, "ball", render, side * 6.1, 13.2, -0.2, 0.8, 1.2, 0.8);
    part(s, "loop", trim, side * 1.75, 13.05, 0.22, 0.9, 0.7, 0.7);
  }
  part(s, "loop", trim, 0, 13.5, 0.24, 2.36, 2.36, 1.6);
  clock(s, 0, 13.5, 0.32, 1.72, 10, 9);
  // Attic and the great dome
  part(s, "column", ashlar, 0, 13.8, -6.4, 12.8, 3.8, 12.8);
  part(s, "column", trim, 0, 15.6, -6.4, 13.2, 0.3, 13.2);
  dome(s, 0, 17.1, -6.4, 5.9);
  line(s, 0xd8dad8, [0, 26.6, -6.4], [0, 30.2, -6.4], 0.07);
  box(s, 0x1c2f6b, 0.85, 29.7, -6.4, 1.6, 0.8, 0.03);
  box(s, 0xc8343c, 0.4, 29.92, -6.38, 0.66, 0.1, 0.03);

  // --- Angled brick bays either side ---------------------------------------
  function corner(p: T.Group, x: number, w: number) {
    const brickwork = w - 1.5;
    box(p, ashlar, x, 6.3, -2, w, 12.6, 4);
    box(p, granite, x, 0.6, 0.06, w + 0.04, 1.2, 0.2);
    box(p, brick, x, 7.7, 0.04, brickwork, 8.2, 0.14);
    // Entrance, three-light window, then a half-round window under the cornice
    box(p, 0x3a2c1f, x, 1.2, 0.1, 2.3, 2.4, 0.08);
    archway(p, x, 2.3, 0.12, 1.15, true);
    box(p, 0xffd08a, x, 1.8, 0.16, 1.7, 0.36, 0.04, true);
    for (const dx of [-0.92, 0, 0.92]) box(p, pane, x + dx, 5.75, 0.14, 0.74, 2.1, 0.06);
    for (const dx of [-1.38, -0.46, 0.46, 1.38]) box(p, trim, x + dx, 5.75, 0.2, 0.18, 2.2, 0.2);
    for (const y of [4.58, 6.94]) box(p, trim, x, y, 0.24, 3.3, 0.22, 0.34);
    box(p, trim, x, 6.2, 0.2, 2.8, 0.08, 0.12);
    archway(p, x, 9.1, 0.13, 1.36);
    box(p, brick, x, 8.35, 0.15, 3.3, 1.5, 0.1);
    box(p, trim, x, 9.05, 0.24, 3.6, 0.22, 0.34);
    for (const dx of [-0.55, 0.55]) box(p, trim, x + dx, 8.35, 0.2, 0.12, 1.2, 0.12);
    for (const side of [-1, 1]) {
      const px = x + side * (w / 2 - 0.4);
      box(p, ashlar, px, 6.3, 0.14, 0.72, 12.4, 0.44);
      for (let y = 1.5; y < 11.6; y += 0.62) box(p, 0xc99c5d, px, y, 0.15, 0.75, 0.045, 0.46);
      part(p, "ball", trim, px, 11.2, 0.42, 0.62, 0.7, 0.3);
    }
    for (const [y, h, d] of [
      [3.75, 0.24, 0.3],
      [7.4, 0.16, 0.18],
      [11.75, 0.2, 0.4],
      [12.1, 0.22, 0.78],
      [12.34, 0.18, 1],
    ])
      box(p, trim, x, y, d / 2 - 0.05, w + 0.1, h, d);
    for (let i = 0; i < w / 0.29; i++) box(p, trim, x - w / 2 + 0.15 + i * 0.29, 11.92, 0.44, 0.14, 0.18, 0.3);
    // Parapet
    box(p, ashlar, x, 12.9, -0.2, w, 1, 0.36);
    box(p, trim, x, 13.45, -0.18, w + 0.1, 0.16, 0.56);
    for (const side of [-1, 1]) part(p, "ball", trim, x + side * (w / 2 - 0.4), 13.95, -0.18, 0.5, 0.8, 0.5);
  }
  const bays = [
    { turn: 0.36, w: 5 },
    { turn: 0.74, w: 5.2 },
  ];
  for (const side of [-1, 1]) {
    let x = side * 6,
      z = -0.2;
    for (const [n, { turn, w }] of bays.entries()) {
      const p = group(s, x, 0, z);
      p.rotation.y = side * turn;
      corner(p, (side * w) / 2, w);
      if (n === 1) {
        part(p, "column", ashlar, side * 2.4, 13.4, -2.9, 5.4, 1.4, 5.4);
        dome(p, side * 2.4, 14.6, -2.9, 2.35);
      }
      x += side * w * Math.cos(turn);
      z -= w * Math.sin(turn);
    }
    const wing = group(s, x, 0, z);
    wing.rotation.y = side * 0.74;
    if (side > 0) street(wing);
    else shops(wing);
  }

  // --- Flinders Street wing -------------------------------------------------
  function street(p: T.Group) {
    const w = 3.7,
      count = 14,
      top = 10.3;
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * w,
        tall = i === 4 || i === 10,
        gable = tall ? 1.6 : 0;
      box(p, brick, x, (top + gable) / 2, -2, w, top + gable, 4);
      box(p, granite, x, 0.5, 0.04, w, 1, 0.12);
      box(p, ashlar, x - w / 2 + 0.28, (top + gable) / 2, 0.1, 0.56, top + gable, 0.34);
      for (let y = 4.2; y < top; y += 0.62) box(p, 0xc99c5d, x - w / 2 + 0.28, y, 0.12, 0.59, 0.045, 0.36);
      for (const [y, h] of [
        [5, 1.7],
        [7.05, 1.5],
      ])
        for (const dx of [-0.62, 0.86]) {
          box(p, pane, x + dx, y, 0.06, 1, h, 0.06);
          box(p, trim, x + dx, y, 0.1, 0.07, h, 0.06);
          for (const e of [-0.56, 0.56]) box(p, trim, x + dx + e, y, 0.1, 0.14, h + 0.2, 0.14);
          for (const e of [-1, 1]) box(p, trim, x + dx, y + e * (h / 2 + 0.08), 0.12, 1.3, 0.16, 0.2);
        }
      for (const dx of [-0.62, 0.86]) {
        archway(p, x + dx, 8.95, 0.08, 0.46);
        box(p, pane, x + dx, 8.65, 0.1, 0.92, 0.62, 0.05);
      }
      for (const [y, h, d] of [
        [3.85, 0.22, 0.24],
        [6.12, 0.13, 0.12],
        [8.1, 0.16, 0.2],
        [top - 0.3, 0.2, 0.36],
        [top, 0.24, 0.74],
      ])
        box(p, trim, x, y, d / 2, w, h, d);
      for (let j = 0; j < 9; j++) box(p, trim, x - w / 2 + 0.2 + j * 0.41, top - 0.17, 0.4, 0.17, 0.16, 0.26);
      box(p, ashlar, x, top + 0.45, -0.1, w, 0.7, 0.3);
      box(p, trim, x, top + 0.84, -0.1, w, 0.13, 0.46);
      if (tall) {
        box(p, ashlar, x, top + 1, 0.05, w + 0.5, 2.2, 1);
        archway(p, x, top + 0.7, 0.58, 0.8);
        box(p, trim, x, top + 2.15, 0.1, w + 0.8, 0.2, 1.3);
        dome(p, x, top + 2.8, -2.4, 1.75);
      }
      // Footpath verandah over lit shopfronts
      box(p, iron, x, 3.3, 1.55, w, 0.24, 3);
      box(p, 0x35463f, x, 3.42, 3.04, w, 0.36, 0.08);
      box(p, i % 3 ? 0xffd9a2 : 0xd9e7ee, x + 0.3, 1.75, 0.12, 2.6, 1.7, 0.06, true);
      for (const dx of [-0.6, 0.3, 1.2]) box(p, iron, x + dx, 1.75, 0.16, 0.06, 1.7, 0.06);
      part(p, "column", iron, x - w / 2, 1.65, 2.9, 0.1, 3.3, 0.1);
    }
    // Clock tower over the Elizabeth Street end
    const x = count * w + 2,
      z = -2;
    box(p, brick, x, 9, z, 4.4, 18, 4.4);
    for (let y = 11; y < 18; y += 0.86) box(p, trim, x, y, z, 4.48, 0.34, 4.48);
    for (const dx of [-2, 2]) for (const dz of [-2, 2]) box(p, ashlar, x + dx, 10, z + dz, 0.7, 20, 0.7);
    box(p, ashlar, x, 16.6, z, 4.7, 3.6, 4.7);
    clock(p, x, 16.6, z + 2.42, 2.7, 10, 9);
    const west = group(p, x - 2.42, 16.6, z);
    west.rotation.y = -pi / 2;
    clock(west, 0, 0, 0, 2.7, 10, 9);
    for (const y of [14.6, 18.6]) box(p, trim, x, y, z, 5.3, 0.36, 5.3);
    box(p, ashlar, x, 20.2, z, 3.6, 3, 3.6);
    for (const dx of [-0.75, 0.75]) box(p, 0x2a2c2b, x + dx, 20.1, z + 1.82, 0.7, 1.7, 0.06);
    box(p, trim, x, 21.8, z, 4.2, 0.3, 4.2);
    for (const dx of [-1.1, 1.1]) for (const dz of [-1.1, 1.1]) box(p, ashlar, x + dx, 23.3, z + dz, 0.6, 2.8, 0.6);
    box(p, trim, x, 24.8, z, 3.4, 0.3, 3.4);
    part(p, "cap", 0x45524b, x, 24.9, z, 2.9, 3, 2.9);
    part(p, "cone", iron, x, 27.4, z, 0.4, 2.4, 0.4);
  }
  // --- Low shops along Swanston Street --------------------------------------
  function shops(p: T.Group) {
    const w = 3.6;
    for (let i = 0; i < 9; i++) {
      const x = -(i + 0.5) * w;
      box(p, ashlar, x, 3.95, -2.4, w, 1.1, 5);
      box(p, trim, x, 4.5, -2.2, w, 0.16, 5.6);
      box(p, 0x2a2f2e, x, 1.7, -2.4, w, 3.4, 4.6);
      box(p, i % 2 ? 0xffdfae : 0xeef0e2, x, 1.6, -0.06, w - 0.6, 1.9, 0.06, true);
      for (const dx of [-0.8, 0, 0.8]) box(p, iron, x + dx, 1.6, 0, 0.07, 2, 0.06);
      box(p, [0x2c4d8c, 0x7c2d2f, 0x2f5a45][i % 3], x, 2.86, 0.02, w - 0.4, 0.42, 0.08);
      box(p, 0xe4dfd0, x, 3.5, 1.5, w, 0.16, 3.4);
      box(p, ashlar, x, 3.62, 3.16, w, 0.42, 0.12);
      part(p, "column", iron, x - w / 2, 1.75, 3, 0.13, 3.5, 0.13);
      part(p, "wedge", 0xcfc8b4, x, 4.9, -2.4, 5.4, w, 1.1, 0, 0, pi / 2);
    }
  }

  ground(k, root, s);
}

function ground(k: Kit, root: T.Group, station: T.Group) {
  const { box, part, line } = k,
    rng = randoms(33);
  const asphalt = 0x585c5f,
    rail = METAL | 0x55595c,
    mark = 0xe8e6de;
  // One broad intersection; the platform stop and station forecourt sit above it.
  box(root, asphalt, 0, -0.2, -20, 260, 0.2, 66);
  box(root, STONE | 0xb9b5ab, 0, -0.06, 12.45, 200, 0.24, 0.3);
  box(station, PAVE | 0x9c9a95, 0, -0.03, -22, 30, 0.16, 56);
  for (const side of [-1, 1]) {
    const flank = k.group(station, side * 14.4, 0, -5.6);
    flank.rotation.y = side * 0.74;
    box(flank, PAVE | 0x9c9a95, side * 26, -0.03, -6, 64, 0.16, 23);
  }
  for (const z of [8.9, 7.45, 4.6, 3.15]) box(root, rail, 0, -0.094, z, 220, 0.012, 0.09);
  for (const x of [-21.5, -20.05, -17.4, -15.95]) box(root, rail, x, -0.09, -8, 0.09, 0.012, 42);
  for (let i = -36; i < 37; i++) if (Math.abs(i * 3 + 4) > 14) for (const z of [10.6, 0.8]) box(root, mark, i * 3, -0.094, z, 1.5, 0.012, 0.12);
  // Zebra-width crossings from the stop to the clocks
  for (let i = 0; i < 15; i++) box(root, mark, 3 + i * 0.001, -0.092, 11 - i * 1.3, 4.6, 0.012, 0.55);
  for (const z of [11.9, -8.9]) box(root, 0xe6b83c, 3, -0.05 + (z < 0 ? 0.09 : 0.12), z, 4.6, 0.02, 0.6);
  // Signals, bollards, overhead and people
  for (const [x, z] of [
    [-12.4, 12.9],
    [6.6, 12.9],
    [-9, -8],
    [13.4, -8.4],
  ]) {
    part(root, "column", 0x2a3032, x, 2.1, z, 0.13, 4.2, 0.13);
    box(root, 0x15191a, x, 3.75, z, 0.4, 1.15, 0.34);
    for (let j = 0; j < 3; j++) part(root, "column", j === 2 ? 0x35d07a : 0x3a2622, x, 4.1 - j * 0.35, z + 0.18, 0.26, 0.05, 0.26, pi / 2, 0, 0, j === 2);
    box(root, 0x15191a, x, 2.5, z + 0.08, 0.3, 0.55, 0.2);
    box(root, 0x3be08a, x, 2.4, z + 0.19, 0.12, 0.2, 0.02, true);
  }
  for (let i = -12; i <= 12; i++) if (i !== 1 && i !== 2) {
    part(station, "column", METAL | 0x8f9698, i * 1.15, 0.48, 6.2 - Math.abs(i) * 0.12, 0.13, 0.96, 0.13);
  }
  for (const x of [-26, 30]) {
    part(root, "column", 0x3a4142, x, 4.6, 11.8, 0.2, 9.2, 0.2);
    part(root, "column", 0x3a4142, x, 4.6, -7.6, 0.2, 9.2, 0.2);
    line(root, 0x25292a, [x, 7.4, 11.8], [x, 7.4, -7.6], 0.03);
  }
  for (const z of [8.2, 3.9]) line(root, 0x25292a, [-110, 6.1, z], [110, 6.1, z], 0.028);
  line(root, 0x25292a, [-26, 7.4, 11.8], [30, 7.4, -7.6], 0.026);
  line(root, 0x25292a, [30, 7.4, 11.8], [-26, 7.4, -7.6], 0.026);
  const person = k.crowd.people(8);
  const either = () => (rng() < 0.5 ? 1 : -1) * (pi / 2);
  for (let i = 0; i < 22; i++) person(station, (rng() - 0.5) * 8, 0.05, 2.5 + rng() * 3.2, either(), "walk", { range: 9 + rng() * 5 });
  for (let i = 0; i < 18; i++) person(station, (rng() - 0.5) * 17, 0.05, 2.4 + rng() * 3.4, rng() * 7, rng() < 0.35 ? "phone" : "stand");
  for (let i = 0; i < 9; i++) person(station, (rng() - 0.5) * 6, 0.85, -2.4 - rng() * 2, rng() < 0.5 ? 0 : pi, "walk", { range: 3 + rng() });
  for (let i = 0; i < 10; i++) person(station, i < 5 ? -10 : 11.5, 0.05, 1 - rng() * 2, either(), "walk", { range: 6 + rng() * 3 });
  for (let i = 0; i < 12; i++) person(root, 1.3 + rng() * 3.6, -0.1, 1.6 + rng() * 2, i % 2 ? 0.06 : pi, "walk", { range: 12 + rng() * 3 });
  for (const [x, z] of [[-7.4, 13.8], [4.4, 13.4], [5.6, 13.9], [9, 14.2], [-9, 14.6]]) person(root, x, 0, z, rng() * 7, "stand");
  tram(k, root, "St Kilda", 33, -10.5, 0.57);
  tram(k, root, "Carlton", -27, 2.3);
}
