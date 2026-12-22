import * as T from "three";
import { GLASS, METAL, PAINT, type Kit, pi, randoms } from "./model";

// The ground, its stands and the outside wall are one model. The visitor runs
// from the gate to a seat without the scenery being exchanged behind them.
const goal = 58, // half the length and width of the playing surface
  wing = 47,
  seat = { angle: 0.94, back: 17, up: 10.5, z: -14.6 };
const teams = [0xb3202c, 0x1b3f8f];
const around = (a: number, d: number, y: number) => {
  const nx = Math.cos(a) / goal,
    nz = Math.sin(a) / wing,
    l = Math.hypot(nx, nz);
  return new T.Vector3(goal * Math.cos(a) + (nx / l) * d, y, wing * Math.sin(a) + (nz / l) * d);
};
// Rows of seats: distance behind the boundary, height, and rise per row.
const tiers = [
  { from: 3.4, y: 1.3, rows: 18, depth: 0.95, rise: 0.63 },
  { from: 20.2, y: 16, rows: 9, depth: 0.88, rise: 0.74 },
  { from: 26.6, y: 25.4, rows: 10, depth: 0.84, rise: 0.82 },
];

function turf() {
  const el = document.createElement("canvas"),
    scale = 2048 / 124;
  el.width = 2048;
  el.height = Math.round(102 * scale);
  const c = el.getContext("2d")!,
    rng = randoms(9);
  c.fillStyle = "rgb(74,128,46)";
  c.fillRect(0, 0, el.width, el.height);
  for (let i = 0; i < 26; i++) {
    c.fillStyle = i % 2 ? "rgba(24,66,20,.2)" : "rgba(176,214,96,.13)";
    c.fillRect((i * el.width) / 26, 0, el.width / 26, el.height);
  }
  for (let i = 0; i < 60000; i++) {
    c.fillStyle = i % 2 ? "rgba(20,52,14,.16)" : "rgba(196,220,120,.12)";
    c.fillRect(rng() * el.width, rng() * el.height, 2, 3);
  }
  c.translate(el.width / 2, el.height / 2);
  c.scale(scale, scale);
  c.strokeStyle = "rgba(255,255,250,.92)";
  c.lineWidth = 0.26;
  c.beginPath();
  c.ellipse(0, 0, goal - 2.6, wing - 2.6, 0, 0, 2 * pi);
  c.stroke();
  c.strokeRect(-18, -18, 36, 36);
  for (const r of [1.4, 4.4]) {
    c.beginPath();
    c.arc(0, 0, r, 0, 2 * pi);
    c.stroke();
  }
  for (const side of [-1, 1]) {
    c.strokeRect(side > 0 ? goal - 9.2 : 2.6 - goal, -2.9, 6.6, 5.8);
    c.beginPath();
    c.arc(side * (goal - 2.6), 0, 36, side > 0 ? pi - 0.98 : -0.98, side > 0 ? pi + 0.98 : 0.98);
    c.stroke();
  }
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

// Eight rows of sixty-four different supporters, in club colours and coats.
function supporters() {
  const w = 40,
    h = 80,
    el = document.createElement("canvas");
  el.width = 64 * w;
  el.height = 8 * h;
  const c = el.getContext("2d")!,
    rng = randoms(412);
  const css = (n: number, k = 1) =>
    "rgb(" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)).join(",") + ")";
  const coats = [0x20242e, 0x2f3947, 0x474c55, 0x5b2027, 0x1d2f55, 0x86827a, 0x35463e, 0xc9c3b6, 0x6f5a48];
  const skins = [0xe8b895, 0xd59e78, 0xb67c55, 0x8a5a3c, 0xf0c7a8, 0x5e3d2a];
  const hairs = [0x1d1512, 0x35241a, 0x6b4a2c, 0xb48c55, 0x8a8681, 0x120f0f];
  for (let row = 0; row < 8; row++)
    for (let i = 0; i < 64; i++) {
      if (rng() < 0.045) continue;
      const x = i * w + w / 2 + (rng() - 0.5) * 5,
        base = (row + 1) * h,
        top = base - 62 - rng() * 9;
      const club = rng() < 0.62,
        colour = club ? teams[rng() < 0.5 ? 0 : 1] : coats[Math.floor(rng() * coats.length)];
      const skin = skins[Math.floor(rng() * skins.length)];
      const body = c.createLinearGradient(x - 15, 0, x + 15, 0);
      body.addColorStop(0, css(colour, 0.62));
      body.addColorStop(0.45, css(colour, 1.05));
      body.addColorStop(1, css(colour, 0.55));
      c.fillStyle = body;
      c.beginPath();
      c.moveTo(x - 15, base);
      c.lineTo(x - 15.5, top + 31);
      c.quadraticCurveTo(x - 14, top + 21, x - 5, top + 19);
      c.lineTo(x + 5, top + 19);
      c.quadraticCurveTo(x + 14, top + 21, x + 15.5, top + 31);
      c.lineTo(x + 15, base);
      c.fill();
      if (club && rng() < 0.6) {
        c.fillStyle = "rgba(245,242,232,.86)";
        c.fillRect(x - 14, top + 33, 28, 7);
      }
      if (rng() < 0.12) {
        c.strokeStyle = css(colour, 0.85);
        c.lineWidth = 7;
        c.lineCap = "round";
        for (const side of rng() < 0.5 ? [-1, 1] : [1]) {
          c.beginPath();
          c.moveTo(x + side * 13, top + 26);
          c.lineTo(x + side * 16, top + 3);
          c.stroke();
          c.fillStyle = css(skin);
          c.beginPath();
          c.arc(x + side * 16, top - 1, 4, 0, 2 * pi);
          c.fill();
        }
      }
      c.fillStyle = css(skin, 0.8);
      c.fillRect(x - 3.6, top + 13, 7.2, 8);
      c.fillStyle = css(hairs[Math.floor(rng() * hairs.length)]);
      c.beginPath();
      c.ellipse(x, top + 7, 8, 9, 0, 0, 2 * pi);
      c.fill();
      c.fillStyle = css(skin);
      c.beginPath();
      c.ellipse(x, top + 10, 6.6, 8, 0, 0, 2 * pi);
      c.fill();
      const hat = rng();
      if (hat < 0.3) {
        c.fillStyle = css(hat < 0.12 ? teams[0] : hat < 0.24 ? teams[1] : 0x24272c);
        c.beginPath();
        c.ellipse(x, top + 5, 8.3, 7, 0, pi, 2 * pi);
        c.fill();
        c.fillRect(x - 8.3, top + 4, 16.6, 3);
      }
      if (rng() < 0.34) {
        const pick = teams[rng() < 0.5 ? 0 : 1];
        for (let n = 0; n < 4; n++) {
          c.fillStyle = n % 2 ? "rgb(240,236,226)" : css(pick);
          c.fillRect(x - 8 + n * 4, top + 18, 4, 5);
          c.fillRect(x - 5, top + 23 + n * 5, 5, 5);
        }
      }
    }
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

function mesh(list: number[], uv: number[], light?: number[]) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(list, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  if (light) g.setAttribute("color", new T.Float32BufferAttribute(light, 3));
  g.computeVertexNormals();
  return g;
}

export function mcg(k: Kit, root: T.Group) {
  const { group, box, part, line, label, surface } = k,
    rng = randoms(77);
  const steel = METAL | 0xb9c0c8,
    dark = 0x20262e,
    concrete = 0x8d8a86;
  const ground = group(root);
  const seatAt = around(seat.angle, seat.back, seat.up),
    out = around(seat.angle, seat.back + 1, seat.up).sub(seatAt);
  ground.rotation.y = Math.atan2(-out.x, out.z);
  ground.position.copy(seatAt.applyAxisAngle(new T.Vector3(0, 1, 0), ground.rotation.y).negate());
  ground.position.z += seat.z;
  // Everything the outside wall hides, switched on as he enters the gate.
  const inside = group(ground),
    near = group(root);
  inside.userData.flat = near.userData.flat = true; // floodlit from every side: no sun shadows

  const field = surface(
    inside,
    new T.PlaneGeometry(124, 102),
    new T.MeshLambertMaterial({ map: turf(), emissive: 0x24401a, emissiveIntensity: 0.55 }),
  );
  field.rotation.x = -pi / 2;
  field.receiveShadow = false;

  const steps = 132,
    seats: number[] = [],
    seatUv: number[] = [],
    seatLight: number[] = [],
    people: number[] = [],
    peopleUv: number[] = [],
    peopleLight: number[] = [];
  const quad = (list: number[], a: T.Vector3, b: T.Vector3, c: T.Vector3, d: T.Vector3) =>
    list.push(...a, ...b, ...c, ...b, ...d, ...c);
  const square = (list: number[], u: number, v: number, u2: number, v2: number) =>
    list.push(u, v, u2, v, u, v2, u2, v, u2, v2, u, v2);
  const shade = (list: number[], r: number, g: number, b: number) => {
    for (let i = 0; i < 6; i++) list.push(r, g, b);
  };
  tiers.forEach((tier, level) => {
    for (let row = 0; row < tier.rows; row++) {
      const d = tier.from + row * tier.depth,
        y = tier.y + row * tier.rise;
      let along = rng() * 64;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * 2 * pi,
          b = ((i + 1) / steps) * 2 * pi;
        const p = around(a, d, y),
          q = around(b, d, y);
        const span = p.distanceTo(q),
          middle = Math.atan2(Math.sin(a + 0.024 - seat.angle), Math.cos(a + 0.024 - seat.angle));
        const block = Math.floor(i / 4) % 2;
        const dim = (level ? 0.62 : 0.86) * (0.92 + block * 0.08);
        // Leave the mouth of the tunnel open.
        if (level === 0 && row > 14 && Math.abs(middle) < 0.056) continue;
        // Tread and riser, then the row of people standing on the tread.
        quad(seats, p, q, around(a, d + tier.depth, y), around(b, d + tier.depth, y));
        quad(seats, around(a, d, y - tier.rise), around(b, d, y - tier.rise), p, q);
        for (let n = 0; n < 2; n++) {
          square(seatUv, 0, 0, 1, 1);
          shade(seatLight, 0.17 * dim, (level ? 0.21 : 0.25) * dim, 0.27 * dim);
        }
        const from = along / 64;
        along += span / 0.56;
        if (i % 4 === 0 && row % 9 !== 8) {
          along += 1;
          quad(seats, around(a, d - 0.02, y + 0.02), around(a + 0.011, d - 0.02, y + 0.02), around(a, d + 0.9, y + 0.02), around(a + 0.011, d + 0.9, y + 0.02));
          square(seatUv, 0, 0, 1, 1);
          shade(seatLight, 0.62 * dim, 0.58 * dim, 0.45 * dim);
        }
        // Real figures take over close to the visitor, so leave those seats.
        if (level === 0 && Math.abs(middle) < 0.24 && row > 6) continue;
        const start = i % 4 === 0 ? 0.013 : 0;
        const band = (Math.floor(rng() * 1000) + row) % 8;
        quad(people, around(a + start, d + 0.45, y), around(b, d + 0.45, y), around(a + start, d + 0.5, y + 1.12), around(b, d + 0.5, y + 1.12));
        square(peopleUv, from, 1 - (band + 1) / 8 + 0.002, along / 64, 1 - band / 8 - 0.004);
        const tone = dim * (0.92 + rng() * 0.16);
        shade(peopleLight, tone, tone * 0.985, tone * 0.98);
      }
    }
  });
  surface(inside, mesh(seats, seatUv, seatLight), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  const crowd = new T.MeshBasicMaterial({
    map: supporters(),
    vertexColors: true,
    alphaTest: 0.5,
    side: T.DoubleSide,
  });
  const clock = { value: 0 };
  crowd.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float clock;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed.y += 0.07 * pow(abs(sin(clock * 2.6 + floor(position.y * 1.6) * 2.4 + position.x * 0.21)), 3.0);",
      );
  };
  surface(inside, mesh(people, peopleUv, peopleLight), crowd);

  // Fascias, boundary boards, roof and lights.
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 2 * pi,
      b = ((i + 1) / steps) * 2 * pi,
      a1 = (a + b) / 2;
    for (const [d, y, h, c] of [
      [20, 15.45, 1.5, 0xd9d8d2],
      [26.4, 24.85, 1.5, 0xd9d8d2],
      [2.9, 0.62, 1.1, 0x1d2730],
    ]) {
      const p = around(a1, d, y),
        n = around(a1, d + 1, y).sub(p);
      part(inside, "box", c, p.x, p.y, p.z, around(a, d, y).distanceTo(around(b, d, y)) + 0.05, h, 0.22, 0, Math.atan2(n.x, n.z));
    }
    const p = around(a1, 25.6, 37.4),
      n = around(a1, 26.6, 37.4).sub(p),
      turn = Math.atan2(n.x, n.z);
    part(inside, "box", 0xe6e8ea, p.x, p.y, p.z, around(a, 30, 0).distanceTo(around(b, 30, 0)) + 0.1, 0.22, 19, -0.1, turn);
    if (i % 2 === 0) {
      const lip = around(a1, 16.6, 35.9);
      line(inside, steel, [lip.x, lip.y, lip.z], [...around(a1, 34, 38)], 0.24);
      line(inside, steel, [...around(a1, 22, 36.6)], [...around(a1, 34, 33)], 0.16);
      part(inside, "box", 0xfffbe8, ...at(around(a1, 17, 35.6)), 2.4, 0.2, 0.7, 0, turn, 0, true);
    }
  }
  const board = document.createElement("canvas");
  board.width = 2048;
  board.height = 64;
  const c = board.getContext("2d")!;
  c.fillStyle = "rgb(12,24,44)";
  c.fillRect(0, 0, 2048, 64);
  c.fillRect(0, 0, 2048, 64);
  c.font = "bold 46px Arial";
  c.textBaseline = "middle";
  const words = ["OPEN SOURCE", "PULL REQUEST \u00233340", "MERGED", "SIX REGRESSION TESTS"];
  words.forEach((text, i) => {
    c.fillStyle = ["rgb(255,255,255)", "rgb(255,190,60)", "rgb(120,240,150)", "rgb(255,255,255)"][i];
    c.fillText(text, 40 + [0, 460, 1080, 1390][i], 34);
  });
  const boards = new T.CanvasTexture(board);
  boards.colorSpace = T.SRGBColorSpace;
  boards.wrapS = T.RepeatWrapping;
  boards.anisotropy = 8;
  const strip: number[] = [],
    stripUv: number[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 2 * pi,
      b = ((i + 1) / steps) * 2 * pi;
    quad(strip, around(a, 2.76, 0.1), around(b, 2.76, 0.1), around(a, 2.76, 1.12), around(b, 2.76, 1.12));
    square(stripUv, (i / steps) * 10, 0, ((i + 1) / steps) * 10, 1);
    quad(strip, around(a, 19.86, 14.9), around(b, 19.86, 14.9), around(a, 19.86, 16), around(b, 19.86, 16));
    square(stripUv, (i / steps) * 12, 0, ((i + 1) / steps) * 12, 1);
  }
  const ribbon = new T.MeshBasicMaterial({ map: boards, side: T.DoubleSide, toneMapped: false });
  surface(inside, mesh(strip, stripUv), ribbon);

  const halo = document.createElement("canvas");
  halo.width = halo.height = 64;
  const hc = halo.getContext("2d")!,
    grad = hc.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,250,232,1)");
  grad.addColorStop(0.2, "rgba(255,244,214,.42)");
  grad.addColorStop(1, "rgba(255,236,200,0)");
  hc.fillStyle = grad;
  hc.fillRect(0, 0, 64, 64);
  for (const a of [0.2, 1.35, 1.95, 2.9, 3.9, 4.72, 5.5]) {
    const p = around(a, 40, 0),
      tower = group(ground, p.x, 0, p.z);
    tower.rotation.y = Math.atan2(-p.x, -p.z);
    part(tower, "column", METAL | 0xd4d8dc, 0, 27, 0, 1.3, 54, 1.3);
    box(tower, dark, 0, 57, 0, 11.5, 9.4, 0.6);
    for (let i = -5; i <= 5; i++)
      for (let j = -4; j <= 4; j++) part(tower, "bead", 0xfffdf0, i * 0.98, 57 + j * 0.98, 0.34, 0.76, 0.76, 0.3, 0, 0, 0, true);
    const glow = surface(
      tower,
      new T.PlaneGeometry(44, 44),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(halo),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0.5,
        fog: false,
        toneMapped: false,
      }),
    );
    glow.position.set(0, 57, 1);
  }
  for (const a of [pi + 0.42, -0.1]) {
    const p = around(a, 23, 29.4),
      screen = group(inside, p.x, p.y, p.z);
    screen.rotation.y = Math.atan2(-p.x, -p.z);
    box(screen, dark, 0, 0, -0.3, 24, 11, 0.6);
    label(screen, "THIRD QUARTER   12:46", 0, 3.9, 0.05, 22.4, 1.9, "rgb(16,24,40)", "white");
    label(screen, "REDS   10.4   64", 0, 0.8, 0.05, 22.4, 3.5, "rgb(150,24,34)", "white");
    label(screen, "BLUES   9.6   60", 0, -3.1, 0.05, 22.4, 3.5, "rgb(24,54,128)", "white");
  }
  for (const side of [-1, 1])
    for (const z of [-7.2, -2.4, 2.4, 7.2]) {
      const h = Math.abs(z) < 3 ? 11.5 : 7,
        x = side * (goal - 2.6);
      part(inside, "column", 0xffffff, x, h / 2, z, 0.2, h, 0.2, 0, 0, 0, true);
      part(inside, "column", teams[side > 0 ? 0 : 1], x, 1.2, z, 0.52, 2.4, 0.52);
    }

  // Supporters close enough to have shoulders, scarves and beanies.
  const coats = [0x20242e, 0x313c4c, 0x4d5159, 0x2f4138, 0x7d7468, teams[0], teams[0], teams[1], teams[1], teams[1]];
  const skins = [0xdda985, 0xc98f68, 0x9b6846, 0xe9bd9c, 0x6d4830];
  const pick = (list: number[]) => list[Math.floor(rng() * list.length)];
  function fan(p: T.Group, x: number, y: number, z: number, turn: number, standing: boolean) {
    const g = new T.Object3D();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    const put = (kind: Parameters<Kit["part"]>[1], c: number, lx: number, ly: number, lz: number, w: number, h: number, d: number, rx = 0, rz = 0) => {
      const v = new T.Vector3(lx, ly, lz).applyEuler(g.rotation).add(g.position);
      part(p, kind, c, v.x, v.y, v.z, w, h, d, rx, turn, rz);
    };
    const coat = pick(coats),
      skin = pick(skins),
      base = standing ? 0.86 : 0.42;
    if (standing) for (const s of [-0.1, 0.1]) put("stub", 0x252b38, s, 0.44, s * 0.8, 0.17, 0.88, 0.19);
    else put("bead", 0x252b38, 0, 0.45, -0.2, 0.42, 0.22, 0.6);
    put("vest", coat, 0, base + 0.28, 0, 0.48, 0.62, 0.3);
    put("bead", skin, 0, base + 0.7, -0.012, 0.19, 0.24, 0.21);
    put("bead", pick([0x18120f, 0x3b291d, 0x6d4d2f, 0x8b8781, 0xa8824f]), 0, base + 0.735, 0.022, 0.21, 0.22, 0.215);
    const club = pick(teams);
    if (rng() < 0.42) {
      put("bead", club, 0, base + 0.785, 0.008, 0.225, 0.2, 0.235);
      if (rng() < 0.5) put("bead", 0xf2eee4, 0, base + 0.9, 0.01, 0.075, 0.07, 0.075);
    }
    if (rng() < 0.5) {
      put("hoop", club, 0, base + 0.575, 0, 0.27, 0.27, 0.6, pi / 2);
      put("box", club, 0.08, base + 0.38, 0.15, 0.09, 0.36, 0.03);
      for (const j of [0.25, 0.37, 0.49]) put("box", 0xf2eee4, 0.08, base + j, 0.158, 0.092, 0.05, 0.028);
    }
    const up = rng() < 0.16;
    for (const s of [-1, 1]) {
      if (up) {
        put("stub", coat, s * 0.27, base + 0.7, -0.03, 0.11, 0.46, 0.12, 0, s * -0.18);
        put("bead", skin, s * 0.31, base + 0.96, -0.03, 0.09, 0.12, 0.09);
      } else put("stub", coat, s * 0.245, base + 0.24, -0.05, 0.12, 0.5, 0.14, 0.3, s * 0.08);
    }
  }
  const aisle = 1.7;
  for (let row = 7; row < 21; row++) {
    const d = tiers[0].from + row * tiers[0].depth,
      z = seat.z + (d - seat.back) + 0.4,
      y = tiers[0].y + row * tiers[0].rise - seat.up;
    const wide = row > 14 ? 15 : 13;
    const mouth = row > 14 ? 2.86 : aisle;
    if (row > 14)
      for (const side of [-1, 1]) {
        const w = row > 17 ? 27 : 6;
        box(near, concrete, side * (mouth + w / 2), y - 0.4, z, w, 0.8, 0.96);
        // Side walls of the tunnel mouth step down with the rows.
        if (row < 18) box(near, PAINT | 0xc9c5be, side * 2.6, y / 2 + 0.12, z - 0.1, 0.5, y + 0.6, 0.97);
      }
    for (const side of [-1, 1])
      for (let n = 0; n * 0.56 < wide; n++) {
        const x = side * (mouth + 0.35 + n * 0.56),
          // Follow the gentle curve of the boundary.
          bend = z - 0.0062 * x * x;
        box(near, 0x24454e, x, y + 0.4, bend + 0.02, 0.47, 0.06, 0.4);
        box(near, 0x24454e, x, y + 0.63, bend + 0.24, 0.47, 0.44, 0.05);
        const blocks = row >= 17 && n * 0.56 < 1.9 + (row - 17) * 0.8;
        if (rng() > 0.05 && !blocks) fan(near, x, y, bend, (rng() - 0.5) * 0.35, rng() < 0.14);
      }
    // Steps down the aisle, with yellow nosings.
    if (row < 15)
      for (const half of [0, 1]) {
        box(near, concrete, 0, y - 0.32 + half * 0.31, z - 0.24 + half * 0.47, aisle * 2, 0.64, 0.48);
        box(near, 0xe5b32a, 0, y + 0.005 + half * 0.31, z - 0.46 + half * 0.47, aisle * 2, 0.012, 0.055);
      }
  }
  box(near, concrete, 0, -0.16, seat.z + 1.9, 5.3, 0.32, 5.6);
  // A rail across the landing keeps him, and the camera, in the aisle.
  for (const x of [-1.62, -0.55, 0.55, 1.62]) part(near, "column", steel, x, 0.5, seat.z - 0.95, 0.05, 1, 0.05);
  for (const y of [0.36, 0.7, 1.02]) line(near, steel, [-1.64, y, seat.z - 0.95], [1.64, y, seat.z - 0.95], 0.05);

  gate(k, root, ground, fan);
  const play = match(k, inside);
  return (time: number, run: number) => {
    inside.visible = near.visible = run > 0.001;
    clock.value = time;
    boards.offset.x = time * 0.035;
    if (run > 0) play(time);
  };
}
const at = (v: T.Vector3): [number, number, number] => [v.x, v.y, v.z];

function gate(
  k: Kit,
  root: T.Group,
  ground: T.Group,
  fan: (p: T.Group, x: number, y: number, z: number, turn: number, standing: boolean) => void,
) {
  const { box, part, line, label } = k,
    steel = METAL | 0xc3c9cf,
    dark = 0x252b33,
    rng = randoms(31);
  const base = -ground.position.y;
  // Glazed concourses behind raking white ribs, stepping out under the roof.
  for (let i = -46; i <= 46; i++) {
    const a = seat.angle + i * 0.0245;
    const p = around(a, 35.4, base),
      q = around(a, 36.4, base).sub(p),
      turn = Math.atan2(q.x, q.z);
    const next = around(a + 0.0245, 35.4, base).distanceTo(p) + 0.04;
    const clear = Math.abs(i * 0.0245) < 0.062;
    const put = (c: number, y: number, h: number, d: number, depth: number, lit = false, w = next) => {
      const v = around(a, d, base + y);
      part(ground, "box", c, v.x, v.y, v.z, w, h, depth, 0, turn, 0, lit);
    };
    if (!clear) {
      put(0x5f5a58, 2.1, 4.2, 35.2, 1.2);
      put(rng() < 0.6 ? 0xffcf8c : 0xd99a5a, 2.3, 2.6, 35.9, 0.1, true, next * 0.82);
      put(dark, 2.3, 2.7, 35.98, 0.08, false, 0.12);
    }
    put(0xd8d5cd, 4.9, 1.2, 35.8, 2.6);
    for (const y of [8, 13, 18]) {
      put(GLASS | 0x35495c, y, 3.5, 35.2, 0.5);
      put(rng() < 0.5 ? 0xffc27a : 0xe8a765, y - 0.75, 1.5, 35.48, 0.05, true, next * 0.76);
      put(0xd8d5cd, y + 2.4, 1.1, 35.7, 2.1);
      put(steel, y - 0.2, 0.06, 36.5, 0.06);
    }
    if (i % 2 === 0) {
      const foot = Math.abs(i) < 3 ? 6.4 : 0;
      line(ground, 0xe9e8e3, [...around(a, 36.9 + foot * 0.085, base + foot)], [...around(a, 38.6, base + 20)], 0.42);
      line(ground, 0xe9e8e3, [...around(a, 38.6, base + 20)], [...around(a, 33, base + 27)], 0.3);
      line(ground, steel, [...around(a, 38.6, base + 20)], [...around(a, 35, base + 20)], 0.18);
    }
    const r = around(a, 34, base + 26.6);
    part(ground, "box", 0xeef0f1, r.x, r.y, r.z, next, 0.3, 12, -0.12, turn);
  }
  // Gate and the concourse he runs through.
  const wall = PAINT | 0xc9c5be;
  for (const side of [-1, 1]) {
    box(root, wall, side * 3.35, 2.1, 2.9, 2.5, 4.2, 2);
    box(root, wall, side * 2.6, 2, -4.1, 0.5, 4, 13);
    box(root, side < 0 ? teams[0] : teams[1], side * 2.33, 1.25, -4.1, 0.04, 0.42, 13);
    for (const z of [0.6, -3.4, -7.4]) {
      box(root, 0x1b2430, side * 2.32, 2.3, z, 0.05, 1.3, 2.3);
      box(root, side < 0 ? 0xffb357 : 0x8fc6ff, side * 2.29, 2.3, z, 0.02, 1.1, 2.1, true);
    }
    part(root, "column", steel, side * 1.05, 0.55, 5.4, 0.12, 1.1, 0.12);
    for (const x of [2.1, 3.15, 4.2]) {
      box(root, METAL | 0x9aa1a8, side * x, 0.52, 5.1, 0.3, 1.04, 1.3);
      box(root, 0x6ff09a, side * x, 1.05, 5.5, 0.16, 0.02, 0.2, true);
    }
  }
  box(root, 0xa9a59e, 0, 4.1, -4, 5.6, 0.3, 13.4);
  box(root, PAINT | 0x1c3a5e, 0, 4.1, -10.72, 5.7, 0.5, 0.1);
  for (let i = 0; i < 4; i++) box(root, 0xfff3d8, 0, 3.93, 0.4 - i * 3.1, 2.2, 0.05, 0.24, true);
  box(root, 0x8d8a86, 0, -0.02, -4, 5.3, 0.06, 14);
  box(root, dark, 0, 4.98, 6.7, 8.2, 1.3, 0.3);
  label(root, "GATE 3", 0, 4.98, 6.86, 7.9, 1.1, "rgb(23,33,46)", "white");
  label(root, "MELBOURNE CRICKET GROUND", 0, 6.5, 7.0, 15.4, 1.2, "rgb(236,233,224)", "rgb(26,44,74)");
  box(root, 0xeceae2, 0, 6.5, 6.8, 15.8, 1.45, 0.35);
  for (const x of [-7, -3.5, 3.5, 7]) line(root, steel, [x, 6.4, 6.7], [x, 6.4, 3], 0.12);
  for (const [x, z, turn, stands] of [
    [-3.6, 8.2, 0.2, 1], [-4.3, 8.6, -0.3, 1], [-5.6, 6.9, 0, 1], [3.3, 7.4, 0.1, 1], [4.1, 8.8, -0.4, 1],
    [5.4, 9.9, 0.6, 1], [6.1, 9.6, -0.7, 1], [-7.7, 10.6, -0.4, 1], [-8.5, 10.1, 0.9, 1], [2.9, 11.6, 0.1, 1],
    [-2.7, 12.4, -0.1, 1], [8.6, 7.8, 0.3, 1], [-10.6, 8.4, -0.6, 1], [10.8, 11, 0.5, 1], [-13, 11.4, -0.8, 1],
  ])
    fan(root, x, 0, z, turn, stands === 1);
}

// Two made-up teams play a scripted passage: a kick, a pack, a mark, repeat.
function match(k: Kit, inside: T.Group) {
  const passage = [
    [4, 6], [22, 15], [37, 6], [50, -1], [30, 20], [8, 27], [-18, 14], [-36, 4], [-14, -9], [10, 14],
  ];
  const kick = 1.9,
    carry = 1.5,
    beat = kick + carry;
  const rng = randoms(5);
  const squad = Array.from({ length: 37 }, (_, i) => {
    const a = i * 2.4,
      r = Math.sqrt((i + 0.5) / 37);
    return { x: Math.cos(a) * r * 46, z: Math.sin(a) * r * 36, team: i === 36 ? 2 : i % 2, off: rng() * 6.28 };
  });
  const place = (n: number) => passage[((n % passage.length) + passage.length) % passage.length];
  function ballAt(time: number) {
    const n = Math.floor(time / beat),
      t = time - n * beat;
    const a = place(n),
      b = place(n + 1);
    const lead = [a[0] + (b[0] - a[0]) * 0.13, a[1] + (b[1] - a[1]) * 0.13];
    if (t < carry) {
      const u = t / carry;
      return [a[0] + (lead[0] - a[0]) * u, 1.15, a[1] + (lead[1] - a[1]) * u, n, 0];
    }
    const u = (t - carry) / kick;
    return [lead[0] + (b[0] - lead[0]) * u, 1.1 + 34 * u * (1 - u) * 0.8 + 0.9 * u, lead[1] + (b[1] - lead[1]) * u, n, u];
  }
  // Players are drawn to the play, most strongly when they are near it.
  function playerAt(i: number, time: number, to: T.Vector3) {
    const p = squad[i];
    let x = 0,
      z = 0,
      total = 0;
    for (let j = -2; j <= 2; j++) {
      const now = time + j * 0.55 + 0.7,
        n = Math.floor(now / beat),
        u = (now - n * beat) / beat;
      const a = place(n),
        b = place(n + 1),
        s = u * u * (3 - 2 * u);
      const bx = a[0] + (b[0] - a[0]) * s,
        bz = a[1] + (b[1] - a[1]) * s;
      const far = Math.hypot(bx - p.x, bz - p.z);
      const pull = p.team === 2 ? 0.75 : 0.24 + 0.68 * Math.exp((-far * far) / 260);
      x += p.x + (bx - p.x) * pull;
      z += p.z + (bz - p.z) * pull;
      total++;
    }
    const gap = 1.1 + (i % 5) * 0.55;
    return to.set(x / total + Math.cos(p.off) * gap + Math.sin(time * 0.5 + p.off) * 0.9, 0, z / total + Math.sin(p.off) * gap + Math.cos(time * 0.43 + p.off) * 0.9);
  }
  const { bead, pill, torso, box } = k.geometries;
  // Shape, colour (0 = club, 1 = shorts), size, joint and offset below it.
  type Limb = [T.BufferGeometry, number, number[], number[], number[], number];
  const skin = 0xb98260;
  const limbs: Limb[] = [
    [torso, 0, [0.52, 0.72, 0.34], [0, 1.24, 0], [0, 0, 0], 0],
    [box, 0xf3f0e6, [0.47, 0.11, 0.35], [0, 1.3, 0], [0, 0, 0], 0],
    [pill, 1, [0.46, 0.36, 0.33], [0, 0.9, 0], [0, 0, 0], 0],
    [bead, skin, [0.25, 0.3, 0.27], [0, 1.77, -0.02], [0, 0, 0], 0],
    [bead, 0x2a1d15, [0.265, 0.24, 0.27], [0, 1.83, 0.02], [0, 0, 0], 0],
  ];
  for (const s of [-1, 1]) {
    limbs.push([pill, skin, [0.12, 0.62, 0.13], [s * 0.31, 1.5, 0], [0, -0.28, -0.03], -s]);
    limbs.push([pill, skin, [0.18, 0.52, 0.19], [s * 0.13, 0.88, 0], [0, -0.24, 0], s]);
    limbs.push([pill, 0, [0.14, 0.46, 0.15], [s * 0.13, 0.88, 0], [0, -0.64, 0.02], s]);
    limbs.push([bead, 0xf4f4f0, [0.13, 0.11, 0.3], [s * 0.13, 0.88, 0], [0, -0.85, -0.06], s]);
  }
  const material = new T.MeshLambertMaterial({ emissive: 0xffffff, emissiveIntensity: 0.05 });
  const colour = new T.Color();
  const parts = limbs.map(([shape, c]) => {
    const mesh = new T.InstancedMesh(shape.clone(), material.clone(), 37);
    squad.forEach(({ team }, i) =>
      mesh.setColorAt(i, colour.setHex(c === 0 ? (team === 2 ? 0xd9e23c : teams[team]) : c === 1 ? (team === 0 ? 0xf2efe6 : 0x16213d) : c)),
    );
    mesh.frustumCulled = false;
    mesh.userData.custom = true;
    inside.add(mesh);
    return mesh;
  });
  const ball = new T.Mesh(bead.clone(), new T.MeshLambertMaterial({ color: 0xf5c518, emissive: 0x6b5200 }));
  ball.scale.set(0.36, 0.56, 0.36);
  ball.userData.custom = true;
  inside.add(ball);
  const blob = new T.InstancedMesh(
    new T.CircleGeometry(0.5, 14).rotateX(-pi / 2),
    new T.MeshBasicMaterial({ color: 0x0c1a08, transparent: true, opacity: 0.4, depthWrite: false }),
    37,
  );
  blob.frustumCulled = false;
  blob.userData.custom = true;
  inside.add(blob);
  const here = new T.Vector3(),
    was = new T.Vector3(),
    root = new T.Object3D(),
    joint = new T.Object3D(),
    leaf = new T.Object3D();
  root.add(joint);
  joint.add(leaf);
  return (time: number) => {
    const [bx, by, bz, n, flight] = ballAt(time);
    let carrier = -1,
      best = 1e9;
    const team = ((n % 3) + 3) % 3 === 1 ? 1 : 0;
    squad.forEach((p, i) => {
      if (p.team !== team) return;
      const d = playerAt(i, time, here).distanceToSquared(was.set(bx, 0, bz));
      if (d < best) {
        best = d;
        carrier = i;
      }
    });
    squad.forEach((p, i) => {
      playerAt(i, time, here);
      playerAt(i, time - 0.12, was);
      const dx = here.x - was.x,
        dz = here.z - was.z,
        speed = Math.min(1, Math.hypot(dx, dz) / 0.12 / 6);
      // Leap for the mark just before the ball comes down.
      const close = Math.hypot(here.x - bx, here.z - bz) < 5 && flight > 0.8;
      const leap = close ? Math.sin(((flight - 0.8) / 0.2) * pi) * 0.9 : 0;
      root.position.set(here.x, leap, here.z);
      const toBall = Math.atan2(here.x - bx, here.z - bz),
        run = Math.atan2(-dx, -dz);
      root.rotation.y = speed > 0.22 ? run : toBall;
      root.scale.setScalar(1.12);
      parts.forEach((mesh, j) => {
        const [, , size, hinge, offset, swing] = limbs[j];
        joint.position.set(hinge[0], hinge[1], hinge[2]);
        const reach = leap > 0 && j >= 5 && (j - 5) % 4 === 0;
        joint.rotation.x = reach ? 2.8 : swing * Math.sin(time * (5 + 5 * speed) + p.off) * (0.12 + 0.75 * speed);
        leaf.position.set(offset[0], offset[1], offset[2]);
        leaf.scale.set(size[0], size[1], size[2]);
        root.updateMatrixWorld(true);
        mesh.setMatrixAt(i, leaf.matrixWorld);
      });
      joint.position.set(0, 0.03 - leap, 0);
      joint.rotation.x = 0;
      leaf.position.set(0, 0, 0);
      leaf.scale.set(1.3, 1, 1.3);
      root.updateMatrixWorld(true);
      blob.setMatrixAt(i, leaf.matrixWorld);
      if (i === carrier && flight === 0) {
        ball.position.set(here.x - Math.sin(root.rotation.y) * 0.34, 1.28, here.z - Math.cos(root.rotation.y) * 0.34);
      }
    });
    if (flight > 0) ball.position.set(bx, by, bz);
    ball.rotation.set(flight * 34, 0, 0.3);
    parts.forEach((m) => (m.instanceMatrix.needsUpdate = true));
    blob.instanceMatrix.needsUpdate = true;
  };
}
