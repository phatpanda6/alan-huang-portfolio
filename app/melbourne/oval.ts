import * as T from "three";
import { type Kit, pi, randoms } from "./model";

// The crowd on the distant terraces is painted once onto a raked elliptical
// surface. Close spectators and players are geometry, so they show parallax.
export function oval(k: Kit, root: T.Group) {
  const { group, box, part, line, label, surface } = k,
    rng = randoms(412);
  const s = group(root, 5.35, -17, -83);
  const dark = 0x192339,
    steel = 0x738499,
    white = 0xfffdf1;
  const colours = [
    0x27395b, 0x26494e, 0x832133, 0xffeeda, 0xdfb531, 0x128280, 0x372e34, 0x475b7a, 0xc83c27, 0x232338,
  ];
  const shirt = () => colours[Math.floor(rng() * colours.length)];
  const field = document.createElement("canvas");
  field.width = field.height = 1024;
  const c = field.getContext("2d")!;
  c.fillStyle = "rgb(83,148,42)";
  c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 20; i++) {
    c.fillStyle = i % 2 ? "rgba(31,79,28,.1)" : "rgba(215,242,108,.12)";
    c.fillRect(i * 51.2, 0, 51.2, 1024);
    c.fillRect(0, i * 51.2, 1024, 51.2);
  }
  c.strokeStyle = "white";
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(512, 512, 485, 488, 0, 0, pi * 2);
  c.stroke();
  c.strokeRect(353, 384, 318, 256);
  for (const r of [8, 54]) {
    c.beginPath();
    c.ellipse(512, 512, r * 1.25, r, 0, 0, 2 * pi);
    c.stroke();
  }
  for (const y of [24, 1000]) {
    c.strokeStyle = "white";
    c.strokeRect(484, y, 56, y === 24 ? 58 : -58);
    c.strokeStyle = "rgb(217,73,40)";
    c.lineWidth = 5;
    c.beginPath();
    c.ellipse(512, y, 368, 296, 0, y === 24 ? 0.47 : pi + 0.47, y === 24 ? pi - 0.47 : pi * 2 - 0.47);
    c.stroke();
  }
  const turf = new T.CanvasTexture(field);
  turf.colorSpace = T.SRGBColorSpace;
  turf.anisotropy = 4;
  const pitch = surface(s, new T.PlaneGeometry(82, 101), new T.MeshBasicMaterial({ map: turf }));
  pitch.rotation.x = -pi / 2;
  for (const sign of [-1, 1])
    for (const x of [-6.45, -2.15, 2.15, 6.45]) {
      const h = Math.abs(x) > 3 ? 5.2 : 9.6;
      part(s, "column", white, x, h / 2, sign * 48, 0.22, h, 0.22, 0, 0, 0, true);
      part(s, "column", 0x256788, x, 0.74, sign * 48, 0.44, 1.48, 0.44);
    }
  const crowd = document.createElement("canvas");
  crowd.width = 1536;
  crowd.height = 288;
  const fans = crowd.getContext("2d")!;
  fans.fillStyle = "rgb(22,31,43)";
  fans.fillRect(0, 0, 1536, 288);
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < 128; i++) {
      const x = 12 * i,
        y = 16 * j + rng() * 3;
      if (i % 32 < 2) {
        fans.fillStyle = "rgb(147,139,119)";
        fans.fillRect(x, y, 12, 14);
        continue;
      }
      fans.fillStyle = "rgb(5,12,25)";
      fans.fillRect(x, y, 12, 14);
      const colour = shirt();
      fans.fillStyle = "rgb(" + [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255].join(",") + ")";
      fans.fillRect(x + 1, y + 6, 10, 10);
      fans.fillStyle = rng() > 0.5 ? "rgb(230,172,122)" : "rgb(162,108,75)";
      fans.fillRect(x + 3, y, 6, 7);
      fans.fillStyle = rng() > 0.83 ? "white" : "rgb(37,29,29)";
      fans.fillRect(x + 2, y, 8, 3);
    }
  const atlas = new T.CanvasTexture(crowd);
  atlas.wrapS = T.RepeatWrapping;
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 1;
  const vertices: number[] = [],
    uv: number[] = [];
  const xy = (a: number, r: number, h: number) => [Math.sin(a) * (r - 9), h, Math.cos(a) * r];
  const n = 96,
    da = (2 * pi) / n;
  for (let i = 0; i < n; i++) {
    const a = i * da;
    for (const [r, y, d, h] of [
      [51, 0.9, 16, 13],
      [66, 15, 9, 7],
      [74, 23, 12, 11],
    ]) {
      if (y > 14 && Math.cos(a) > 0.9) continue;
      if (y < 14 && Math.cos(a) > 0.955) continue;
      for (const [j, l] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        vertices.push(...xy(a + j * da, r + l * d, y + h * l));
        uv.push((i + j) / 18, l);
      }
      const p = xy(a, r, y - 0.51),
        q = xy(a + da, r, y - 0.51);
      line(s, i % 6 < 3 ? 0x145e95 : 0x99233d, p, q, 1.5, true);
      line(s, white, xy(a, r, y + 0.14), xy(a + da, r, y + 0.14), 0.13, true);
    }
    if (Math.cos(a) > 0.9) continue;
    const roof = xy(a, 81, 34.3);
    part(s, "box", steel, roof[0], roof[1], roof[2], 6.2, 0.64, 12, 0.15, a);
    line(s, white, xy(a, 75, 34.8), xy(a + da, 75, 34.8), 0.38, true);
    if (i % 3 === 0) line(s, dark, xy(a, 85, 39.74), xy(a, 75, 34.74), 0.29);
  }
  const terraces = new T.BufferGeometry();
  terraces.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  terraces.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  surface(s, terraces, new T.MeshBasicMaterial({ map: atlas, color: 0xb1b9c9, side: T.DoubleSide }));
  for (const a of [-2.62, -1.86, 1.86, 2.62]) {
    const [x, , z] = xy(a, 88, 0),
      tower = group(s, x, 0, z);
    tower.rotation.y = a + pi;
    part(tower, "column", steel, 0, 26, 0, 1.58, 52, 1.58);
    box(tower, dark, 0, 51, 0, 13, 8, 0.84);
    for (let i = -5; i <= 5; i++)
      for (let j = -3; j <= 3; j++)
        box(tower, 0xfff9d6, i * 1.13, 51 + j * 1.03, 0.49, 0.94, 0.79, 0.19, true);
  }
  box(s, dark, 0, 31, -72, 28, 12, 1);
  label(s, "MCG    •    Q3    12:46", 0, 34, -71.43, 25, 3.72, "rgb(26,42,56)", "white");
  label(s, "10.4  64     9.6  60", 0, 29, -71.43, 25, 5.43, "rgb(15,58,68)", "white");
  // A clear central aisle to the front railing.
  box(s, 0x182633, 0, 16, 74, 50, 1.7, 16);
  box(s, 0x192432, 0, 19, 85, 6, 7, 0.31);
  for (const sign of [-1, 1]) {
    for (let row = 0; row < 4; row++) {
      for (let j = 0; j < 20; j++) {
        const x = sign * (2.51 + j * 0.69),
          z = 66.49 + row * 1.21,
          y = 16.61 + row * 0.41;
        box(s, 0x1b3337, x, y, z, 0.67, 1.25, 1.28);
        part(s, "column", shirt(), x, y + 0.98, z, 0.57, 0.716, 0.41);
        part(s, "rock", rng() < 0.8 ? 0x241b19 : 0xad8551, x, y + 1.52, z, 0.396, 0.45, 0.386);
        if (j % 4 === 2) line(s, 0xc9966d, [x - 0.24, y + 1.26, z], [x - 0.3, y + 1.84, z - 0.156], 0.115);
      }
    }
    box(s, dark, sign * 1.94, 18.78, 77.5, 0.21, 3.65, 10);
    for (let row = 0; row < 13; row++)
      for (let i = 0; i < 24; i++) {
        const x = sign * (1.9 + i * 0.609),
          z = 65 - row * 0.94,
          y = 15.22 - row * 0.89;
        box(s, 0x1f4d50, x, y + 0.41, z, 0.607, 1.05, 0.92);
        part(s, "column", shirt(), x, y + 1.13, z, 0.54, 0.73, 0.45);
        part(s, "rock", rng() > 0.38 ? 0x382931 : 0xaf8261, x, y + 1.63, z, 0.343, 0.41, 0.39);
        if (i % 5 === 1) line(s, 0xbf805d, [x, y + 1.21, z], [x + 0.28, y + 1.92, z - 0.3], 0.096);
      }
  }
  box(s, 0xb3aba3, 0, 16.85, 76, 3.9, 0.3, 20.3);
  box(s, 0x162332, 0, 20.71, 77.5, 4.2, 0.3, 10);
  for (const x of [-1.65, 1.65]) part(s, "column", steel, x, 17.5, 66.3, 0.08, 1.01, 0.08);
  line(s, steel, [-2, 18, 66.3], [2, 18, 66.3], 0.072);
  for (const z of [73, 76, 79]) box(s, 0xffe7af, 0, 20.48, z, 1.18, 0.045, 0.29, true);
  // Two fictional teams, one umpire and a kick across the centre square.
  const players = Array.from({ length: 37 }, (_, i) => {
    const p = group(s),
      shirt = i === 36 ? 0xefec27 : i % 2 ? 0xcd252e : 0x1348a7;
    const a = i * 2.4,
      r = Math.sqrt(i / 37);
    box(p, shirt, 0, 1.15, 0, 0.55, 0.77, 0.36, true);
    box(p, white, 0, 0.78, 0, 0.53, 0.34, 0.362, true);
    part(p, "rock", 0xad7650, 0, 1.72, 0, 0.37, 0.41, 0.4);
    for (const side of [-1, 1]) {
      box(p, 0xae7046, side * 0.17, 0.34, 0, 0.167, 0.69, 0.21);
      box(p, 0xd8a075, side * 0.336, 1.16, 0, 0.14, 0.676, 0.18);
    }
    return { p, x: Math.sin(a) * r * 34, z: Math.cos(a) * r * 43 };
  });
  const ball = group(s);
  part(ball, "ball", 0xffcb15, 0, 0, 0, 0.54, 0.85, 0.54, 0, 0, 0, true);
  return (time: number) => {
    const kick = Math.sin(time * 0.87);
    ball.position.set(12 * kick, 1.6 + 7 * (1 - kick * kick), 4 + kick * 8);
    ball.rotation.z = time * 6;
    players.forEach(({ p, x, z }, i) => {
      p.position.set(
        i < 2 ? (i ? 12 : -12) : x + Math.sin(time * 0.76 + i) * 3,
        0.092 * Math.abs(Math.sin(i + time * 6)),
        i < 2 ? (i ? 12 : -4) : z + Math.cos(time + i) * 1.72,
      );
      p.rotation.y = Math.sin(i + time);
    });
  };
}
