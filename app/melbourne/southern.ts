import * as T from "three";
import { GLASS, METAL, PAINT, PAVE, STONE, type Kit, pi, randoms } from "./model";

// Southern Cross from its Collins Street corner, drawn from photographs. The
// concourse is at street level; platforms run away beneath the wave roof.
const tube = PAINT | 0xd6d5cf,
  steel = 0x3b4247,
  deck = -5.6, // platform level
  bed = deck - 1.05,
  back = -92,
  lip = 17.6;
const spine = 15; // valleys with columns at ±15, ±45; crests between them
const lens = (z: number) => 0.5 + 2.3 * Math.abs(Math.sin(((z + 4) * pi) / 26));
export const roof = (x: number, z: number) => {
  const crest = (1 + Math.cos((x * pi) / spine)) / 2;
  return 8.6 + 6 * crest + (0.9 + 1.5 * crest) * Math.cos((z * pi) / 13 + (Math.abs(x) > spine ? pi * 0.7 : 0.6));
};

function quilt() {
  const image = document.createElement("canvas");
  image.width = image.height = 512;
  const c = image.getContext("2d")!,
    rng = randoms(21);
  c.fillStyle = "rgb(178,150,112)";
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      c.fillStyle = `rgba(${rng() < 0.5 ? "70,48,26" : "255,232,190"},${rng() * 0.13})`;
      c.fillRect(i * 128, j * 128, 128, 128);
      c.strokeStyle = "rgba(66,50,34,.4)";
      c.lineWidth = 1.6;
      for (const [a, b] of [[0, 128], [128, 0]]) {
        c.beginPath();
        c.moveTo(i * 128 + a, j * 128);
        c.lineTo(i * 128 + b, j * 128 + 128);
        c.stroke();
      }
    }
  c.fillStyle = "rgba(52,42,32,.75)";
  for (let i = 0; i < 4; i++) {
    c.fillRect(i * 128 - 2, 0, 5, 512);
    c.fillRect(0, i * 128 - 1, 512, 3);
  }
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}
// A sheet from x=a to x=b following a height, both edges free to wander.
function sheet(from: (z: number) => number, to: (z: number) => number, across: number, lift = 0) {
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = [],
    deep = 74;
  for (let j = 0; j <= deep; j++) {
    const z = lip + ((back - lip) * j) / deep;
    for (let i = 0; i <= across; i++) {
      const x = from(z) + ((to(z) - from(z)) * i) / across;
      position.push(x, roof(x, z) + lift, z);
      uv.push(x / 9, z / 9);
      if (i < across && j < deep) {
        const a = j * (across + 1) + i,
          b = a + across + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

type Livery = { side: string; top: string; front: string; low: string; doors: number; body: number };
const regional: Livery = { side: "rgb(92,44,134)", top: "rgb(236,178,34)", front: "rgb(92,44,134)", low: "rgb(190,195,198)", doors: 0x5c2c86, body: 0xb4b9bc },
  suburban: Livery = { side: "rgb(28,104,176)", top: "rgb(28,104,176)", front: "rgb(240,242,242)", low: "rgb(244,196,40)", doors: 0xf0bd2a, body: 0xdfe3e5 };
function nose(l: Livery) {
  const image = document.createElement("canvas");
  image.width = image.height = 512;
  const c = image.getContext("2d")!;
  c.fillStyle = l.front;
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = l.top;
  c.fillRect(0, 0, 512, 130);
  c.fillStyle = l.side;
  c.fillRect(0, 0, 56, 512);
  c.fillRect(456, 0, 56, 512);
  c.fillStyle = l.low;
  c.beginPath();
  c.moveTo(60, 330);
  c.quadraticCurveTo(256, 420, 452, 330);
  c.lineTo(430, 440);
  c.lineTo(82, 440);
  c.fill();
  c.fillStyle = "rgb(24,28,31)";
  c.fillRect(0, 440, 512, 72);
  const sky = c.createLinearGradient(0, 110, 0, 340);
  sky.addColorStop(0, "rgb(62,78,88)");
  sky.addColorStop(1, "rgb(16,21,25)");
  c.fillStyle = sky;
  c.beginPath();
  c.moveTo(96, 112);
  c.lineTo(416, 112);
  c.lineTo(402, 318);
  c.quadraticCurveTo(256, 372, 110, 318);
  c.fill();
  c.fillStyle = "rgb(255,168,48)";
  c.font = "bold 30px Arial";
  c.textAlign = "center";
  c.fillText("CITY", 256, 98);
  for (const x of [92, 420]) {
    c.fillStyle = "rgb(20,24,27)";
    c.beginPath();
    c.ellipse(x, 372, 19, 34, 0, 0, 7);
    c.fill();
    c.fillStyle = "rgb(255,252,236)";
    for (const y of [358, 386]) {
      c.beginPath();
      c.arc(x, y, 10, 0, 7);
      c.fill();
    }
  }
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshStandardMaterial({ map, roughness: 0.25, metalness: 0.1, side: T.DoubleSide });
}
function noseShape() {
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = [],
    n = 16,
    m = 10;
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1,
        v = j / m;
      const reach = (1 - Math.abs(u) ** 3.2) * 1.15 * (1 - 0.85 * Math.max(0, v - 0.35) ** 1.5);
      const pinch = 1 - 0.12 * Math.max(0, v - 0.75) * 4 * Math.abs(u) ** 2;
      position.push(u * 1.47 * pinch, 0.35 + v * 3.45 - 0.22 * Math.abs(u) ** 4 * v, reach);
      uv.push(i / n, v);
      if (i < n && j < m) {
        const a = j * (n + 1) + i,
          b = a + n + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

export function southern(k: Kit, root: T.Group) {
  const { line, part, box, label, group, surface } = k,
    rng = randoms(235),
    person = k.crowd.people(51);

  // --- Roof -----------------------------------------------------------------
  const lining = new T.MeshStandardMaterial({
    map: quilt(),
    side: T.DoubleSide,
    roughness: 0.7,
    emissive: 0x9a7e5a,
    emissiveIntensity: 0.32,
  });
  const skylight = new T.MeshBasicMaterial({ color: 0xeaf3f8, side: T.DoubleSide, transparent: true, opacity: 0.82, toneMapped: false });
  for (const v of [-2, -1, 0, 1, 2]) {
    const a = v * 2 * spine - spine,
      b = a + 2 * spine;
    surface(root, sheet((z) => a + lens(z), (z) => b - lens(z), 30), lining);
  }
  for (const x of [-45, -15, 15, 45]) {
    surface(root, sheet((z) => x - lens(z), (z) => x + lens(z), 4, 0.1), skylight);
    // Spine truss: two edge chords, one deep chord and zigzag webs
    for (let z = lip; z > back; z -= 2.4) {
      const n = z - 2.4,
        deep = (q: number) => [x, roof(x, q) - 1.75, q];
      line(root, tube, deep(z), deep(n), 0.24);
      for (const s of [-1, 1]) {
        const edge = (q: number) => [x + s * lens(q), roof(x + s * lens(q), q) - 0.12, q];
        line(root, tube, edge(z), edge(n), 0.17);
        line(root, tube, deep(z), edge(n), 0.1);
        line(root, tube, deep(n), edge(n), 0.1);
      }
    }
  }
  // Curved ribs under the vaults
  for (let z = lip - 0.4; z > back; z -= 5.2)
    for (let x = -46; x < 46; x += 2)
      line(root, steel, [x, roof(x, z) - 0.2, z], [x + 2, roof(x + 2, z) - 0.2, z], 0.12);
  // Rolled aluminium edge above the street
  for (let x = -74; x < 74; x += 1.5) line(root, PAINT | 0x7d8a93, [x, roof(x, lip) + 0.12, lip], [x + 1.5, roof(x + 1.5, lip) + 0.12, lip], 0.62);
  for (const x of [-45, -15, 15, 45])
    for (const z of [11.5, -14, -40, -66]) {
      const foot = z > 0 ? 0 : deck;
      part(root, "column", tube, x, (foot + 4.6) / 2, z, 1.15, 4.6 - foot, 1.15);
      part(root, "column", steel, x, foot + 0.3, z, 1.24, 0.6, 1.24);
      part(root, "ball", tube, x, 4.6, z, 1.25, 1.1, 1.25);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          // Arms meet the spine truss at the edges of the skylight.
          const tz = z + b * 5.6,
            tx = x + a * lens(tz);
          line(root, tube, [x, 4.6, z], [tx, roof(tx, tz) - 0.1, tz], 0.4);
          line(root, tube, [x, 4.6, z], [x, roof(x, z + b * 2.4) - 1.75, z + b * 2.4], 0.26);
        }
    }

  // --- Street front and concourse -------------------------------------------
  box(root, STONE | 0x8f918f, 0, -0.45, 1.25, 150, 0.4, 0.5);
  box(root, STONE | 0x77797a, 0, (deck - 0.6) / 2, 1.6, 150, -deck, 0.3);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const x = s * (6.9 + i * 2.3);
      box(root, GLASS | 0x33474f, x, 3.5, 13.4, 2.24, 7, 0.06);
      box(root, steel, x - s * 1.15, 3.6, 13.45, 0.13, 7.2, 0.3);
      for (const y of [2.6, 5]) box(root, steel, x, y, 13.44, 2.3, 0.07, 0.16);
    }
    box(root, steel, s * 25, 7.2, 13.44, 39, 0.3, 0.4);
    box(root, steel, s * 25, 0.12, 13.44, 39, 0.24, 0.3);
  }
  // Name over the open entrance
  box(root, PAINT | 0x1d3f72, 0, 5.35, 13.5, 11.4, 1.15, 0.3);
  label(root, "Southern Cross Station", 0, 5.35, 13.67, 8.6, 0.86, "rgb(29,63,114)", "white");
  for (const x of [-5.75, 5.75]) box(root, steel, x, 3.1, 13.5, 0.26, 6.2, 0.3);
  // Gate line. The wide gate in the middle stands open.
  for (let i = 0; i < 12; i++) {
    const x = (i < 6 ? -1 : 1) * (0.95 + (i % 6) * 0.82);
    box(root, METAL | 0xb3b9bc, x, 0.52, 9.4, 0.22, 1.04, 1.7);
    box(root, 0x22282b, x, 1.06, 9.4, 0.23, 0.05, 1.66);
    box(root, i % 5 === 2 ? 0xe5453a : 0x53d07c, x, 0.86, 10.26, 0.12, 0.12, 0.015, true);
    box(root, 0xa3cc3e, x, 1.1, 9.95, 0.17, 0.03, 0.26);
    if (i % 6) box(root, GLASS | 0x9fc3c6, x - Math.sign(x) * 0.4, 0.75, 9.3, 0.56, 0.8, 0.03);
  }
  for (const s of [-1, 1]) {
    // Round-ended shop pavilions with white slatted heads
    const x = s * 13.5;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 2 * pi;
      box(root, PAINT | 0xeceae4, x + 4.4 * Math.sin(a), 3.75, 6.2 + 2.9 * Math.cos(a), 0.16, 1.5, 0.16);
    }
    part(root, "column", 0xd9d6cd, x, 3, 6.2, 9.2, 0.18, 6.2);
    part(root, "column", 0xd9d6cd, x, 4.5, 6.2, 9.2, 0.18, 6.2);
    part(root, "column", GLASS | 0x46402f, x, 1.5, 6.2, 8.6, 3, 5.6);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 2 * pi;
      box(root, i % 3 ? 0xffd9a0 : 0xffb46a, x + 4.32 * Math.sin(a), 1.75, 6.2 + 2.82 * Math.cos(a), 0.62, 1.3, 0.3, true);
    }
    label(root, s < 0 ? "COFFEE" : "BAKERY", x - s * 1.6, 3.72, 9.15, 2.4, 0.5, s < 0 ? "rgb(122,48,38)" : "rgb(38,92,74)", "white");
  }
  // Glass balustrade over the platforms, with a wide view between posts
  for (let x = -48; x <= 48; x += 2) {
    box(root, METAL | 0xaab0b3, x, 0.52, 1.25, 0.06, 1.04, 0.09);
    box(root, METAL | 0xaab0b3, x + 1, 1.06, 1.25, 2, 0.06, 0.1);
  }
  const clear = new T.MeshStandardMaterial({ color: 0xbfd9dc, transparent: true, opacity: 0.17, roughness: 0.05, side: T.DoubleSide });
  const guard = surface(root, new T.PlaneGeometry(98, 0.9), clear);
  guard.position.set(0, 0.52, 1.25);
  departures(k, root, 4.7, 3.7, 1.4);
  for (const x of [3.1, 6.3]) line(root, steel, [x, 4.5, 1.4], [x, roof(x, 1.4) - 0.3, 1.4], 0.06);

  // --- Platforms, tracks and trains -----------------------------------------
  const depth = 1 - back,
    mid = (1 + back) / 2;
  box(root, 0x57534e, 0, bed - 0.1, mid, 150, 0.2, depth);
  const shell = noseShape(),
    paint = [nose(regional), nose(suburban)];
  for (let i = -2; i <= 2; i++) {
    const x = i * 15;
    box(root, STONE | 0x6b6a66, x, deck - 0.6, mid - 2, 7, 1, depth - 4);
    box(root, PAVE | 0x74767a, x, deck - 0.05, mid - 2, 7, 0.1, depth - 4);
    for (const s of [-1, 1]) {
      box(root, 0xe7e2d3, x + s * 3.42, deck + 0.006, mid - 2, 0.16, 0.012, depth - 4);
      box(root, 0xf0be32, x + s * 3.2, deck + 0.006, mid - 2, 0.1, 0.012, depth - 4);
      for (let n = 0; n < 5; n++) box(root, 0xd4572b, x + s * (2.94 - n * 0.1), deck + 0.008, mid - 2, 0.06, 0.016, depth - 4);
    }
    for (let z = -8; z > back; z -= 13) {
      // Y-shaped lamp posts, signs, seats and vending
      part(root, "column", tube, x + 0.9, deck + 1.9, z, 0.15, 3.8, 0.15);
      for (const s of [-1, 1]) {
        line(root, tube, [x + 0.9, deck + 3.3, z], [x + 0.9 + s * 2, deck + 4.6, z], 0.09);
        box(root, 0xfff3d6, x + 0.9 + s * 2, deck + 4.55, z, 1, 0.07, 0.32, true);
      }
      box(root, i % 2 ? 0x1d3f72 : 0x532a78, x - 1, deck + 2.9, z + 1.6, 1.5, 0.6, 0.12);
      if (z > -48) label(root, `${i * 2 + 5}  ${i * 2 + 6}`, x - 1, deck + 2.9, z + 1.67, 1.3, 0.5, i % 2 ? "rgb(29,63,114)" : "rgb(83,42,120)", "white");
      part(root, "column", steel, x - 1, deck + 1.3, z + 1.6, 0.1, 2.6, 0.1);
      box(root, METAL | 0x8e9699, x - 0.6, deck + 0.45, z - 3, 0.5, 0.08, 2.4);
      box(root, METAL | 0x8e9699, x - 0.36, deck + 0.75, z - 3, 0.06, 0.5, 2.4);
      box(root, 0xb2312b, x + 1.3, deck + 0.95, z - 6, 0.9, 1.9, 0.8);
      box(root, 0xffe9c4, x + 1.3, deck + 1.2, z - 5.58, 0.62, 1.05, 0.03, true);
    }
    for (let n = 0; n < 8; n++) person(root, x + (n % 2 ? 2.35 : -2.2) + rng() * 0.4, deck, -16 - rng() * 24, n % 3 ? 0 : pi, "walk", { range: 10 + rng() * 10 });
    for (let n = 0; n < 8; n++) person(root, x + (rng() - 0.5) * 5, deck, -6 - rng() * 44, rng() * 7, rng() < 0.4 ? "phone" : "stand");
    for (const s of [-1, 1]) {
      const tx = x + s * 5.55;
      for (let n = 0; n < 100; n++) box(root, 0x3a3532, tx, bed + 0.04, 0.4 - n * 0.9, 2.5, 0.1, 0.26);
      for (const dx of [-0.8, 0.8]) box(root, METAL | 0x8f9294, tx + dx, bed + 0.16, mid, 0.08, 0.16, depth);
      if ((i * 2 + s + 10) % 5 !== 2) {
        const metro = i > 0 ? 1 : 0;
        train(tx, -5 - rng() * 17, metro ? suburban : regional, paint[metro]);
      }
    }
  }
  function train(x: number, z: number, l: Livery, front: T.Material) {
    const g = group(root, x, bed + 0.12, z);
    const cap = surface(g, shell, front);
    cap.castShadow = true;
    const band = new T.Color(l.side).getHex();
    for (let j = 0; j < 4; j++) {
      const c = -j * 18.4 - 9;
      box(g, METAL | l.body, 0, 1.95, c, 2.9, 2.7, 17.9);
      part(g, "pill", band, 0, 3.32, c, 2.72, 17.9, 0.9, pi / 2);
      box(g, 0x25292c, 0, 0.48, c, 2.6, 0.5, 17.4);
      if (j) box(g, 0x1e2224, 0, 1.9, c + 9.2, 2.3, 2.7, 0.6);
      for (const s of [-1, 1]) {
        box(g, PAINT | 0x1b2226, s * 1.46, 2.32, c, 0.03, 0.98, 16.6);
        box(g, band, s * 1.465, 1.16, c, 0.03, 0.2, 17.9);
        for (const d of [-5.6, 0, 5.6]) {
          for (const e of [-0.36, 0.36]) {
            box(g, PAINT | l.doors, s * 1.475, 1.86, c + d + e, 0.04, 2.16, 0.68);
            box(g, GLASS | 0x3a4a52, s * 1.5, 2.3, c + d + e, 0.02, 0.92, 0.42);
          }
        }
        for (const d of [-7.2, -3.9, -1.9, 1.9, 3.9, 7.2]) box(g, 0xffe6bb, s * 1.478, 2.4, c + d, 0.012, 0.55, 1.2, true);
      }
      for (const d of [-5, 1, 5.5]) box(g, 0x7a8083, 0, 3.86, c + d, 1.7, 0.26, 2.6);
      for (const d of [-6.4, 6.4]) for (const e of [-0.95, 0.95]) part(g, "column", 0x1d2021, 0, 0.36, c + d + e, 0.8, 2.2, 0.8, 0, 0, pi / 2);
    }
  }
  // Escalators from the concourse to the side platforms
  for (const x of [-15, 15]) {
    const slope = Math.atan2(-deck, 10);
    for (const dx of [-1.5, 0, 1.5]) {
      part(root, "box", steel, x + dx, deck / 2 - 0.2, -4, 1.1, 0.35, 11.5, -slope);
      for (const s of [-0.55, 0.55]) {
        part(root, "box", GLASS | 0x8fa8ad, x + dx + s, deck / 2 + 0.5, -4, 0.05, 0.8, 11.5, -slope);
        part(root, "box", 0x17191a, x + dx + s, deck / 2 + 0.95, -4, 0.1, 0.08, 11.5, -slope);
      }
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = (rng() < 0.5 ? -1 : 1) * (1.5 + rng() * 8),
      z = i < 9 ? 14.4 + rng() * 2.6 : 2.4 + rng() * 5.6;
    if (Math.abs(x) < (z < 8 ? 5.6 : 2.6)) continue;
    // Walkers keep clear of the line he runs along.
    const range = Math.min(7, 2 * (Math.abs(x) - (z < 8 ? 4.4 : 1.9)));
    if (range > 2.5) person(root, x, 0, z, (rng() < 0.5 ? 1 : -1) * (pi / 2), "walk", { range });
    else person(root, x, 0, z, rng() * 7, rng() < 0.4 ? "phone" : "stand");
  }
  // Daylight and city beyond the far end
  for (let i = -7; i <= 7; i++) {
    const h = 14 + rng() * 34;
    box(root, GLASS | [0x6f8fa6, 0x8d9da6, 0x59748c][(i + 7) % 3], i * 13, h / 2 - 4, back - 26 - rng() * 14, 9 + rng() * 3, h, 9);
  }
}

function departures(k: Kit, p: T.Group, x: number, y: number, z: number) {
  const image = document.createElement("canvas");
  image.width = 1024;
  image.height = 448;
  const c = image.getContext("2d")!;
  c.fillStyle = "rgb(13,16,20)";
  c.fillRect(0, 0, 1024, 448);
  c.fillStyle = "rgb(83,42,120)";
  c.fillRect(0, 0, 1024, 74);
  c.fillStyle = "white";
  c.font = "bold 44px Arial";
  c.textBaseline = "middle";
  c.fillText("Departures", 26, 40);
  c.textAlign = "right";
  c.fillText("11:00", 998, 40);
  const rows = [
    ["11:04", "Geelong", "6", "4 min"],
    ["11:10", "Ballarat", "4", "10 min"],
    ["11:12", "Bendigo", "2", "12 min"],
    ["11:20", "Traralgon", "8", "20 min"],
    ["11:32", "Seymour", "3", "32 min"],
  ];
  c.font = "bold 42px Arial";
  rows.forEach((row, i) => {
    const line = 114 + i * 70;
    c.fillStyle = i % 2 ? "rgb(20,25,31)" : "rgb(28,34,42)";
    c.fillRect(0, line - 35, 1024, 70);
    c.fillStyle = "rgb(255,184,64)";
    c.textAlign = "left";
    c.fillText(row[0], 26, line);
    c.fillStyle = "white";
    c.fillText(row[1], 200, line);
    c.textAlign = "right";
    c.fillText(row[2], 760, line);
    c.fillStyle = "rgb(150,225,170)";
    c.fillText(row[3], 998, line);
  });
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  k.box(p, 0x15191c, x, y, z, 3.7, 1.7, 0.16);
  const mesh = k.surface(p, new T.PlaneGeometry(3.5, 1.53), new T.MeshBasicMaterial({ map, toneMapped: false }));
  mesh.position.set(x, y, z + 0.09);
}
