import * as T from "three";
import { type Kit, pi, randoms } from "./model";

// Original moquette patterns. Three colourways share a single atlas and draw call.
function upholstery(k: Kit, car: T.Group, rail: boolean) {
  const image = document.createElement("canvas");
  image.width = 768;
  image.height = 256;
  const c = image.getContext("2d")!,
    rng = randoms(388);
  for (const [i, colour] of ["rgb(62,125,64)", "rgb(32,64,139)", "rgb(216,91,23)"].entries()) {
    c.save();
    c.translate(i * 256, 0);
    c.beginPath();
    c.rect(0, 0, 256, 256);
    c.clip();
    c.fillStyle = colour;
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 20; j++) {
      c.strokeStyle = j % 3 ? "rgba(10,25,44,.78)" : i === 0 ? "rgb(217,181,71)" : "rgba(202,228,255,.66)";
      c.lineWidth = i === 0 ? 3 : 12 + rng() * 16;
      c.setLineDash(i === 0 && j % 2 ? [3, 5] : []);
      c.beginPath();
      c.moveTo(-20, rng() * 310);
      c.quadraticCurveTo(60 + rng() * 150, rng() * 260, 280, rng() * 240);
      c.stroke();
    }
    for (let j = 0; j < 8200; j++) {
      c.fillStyle = j % 2 ? "rgba(255,255,235,.19)" : "rgba(0,0,0,.2)";
      c.fillRect(256 * rng(), 256 * rng(), 1, 2);
    }
    c.restore();
  }
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const vertices: number[] = [],
    uv: number[] = [];
  function patch(x: number, z: number, f: number, priority: boolean) {
    const tile = priority ? 2 : rail ? 1 : 0;
    const profile = [
      [0.51, 0.52],
      [0.042, 0.52],
      [-0.025, 1.18],
      [-0.034, 1.24],
    ];
    for (let i = 0; i < 3; i++)
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const [dx, y] = profile[i + b];
        vertices.push(x + dx * f, y, z + (a - 0.5) * 0.449);
        uv.push((tile + 0.01 + a * 0.98) / 3, (i + b) / 3);
      }
  }
  function finish() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    k.surface(car, geo, new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.95 }));
  }
  return { patch, finish };
}

export function vehicle(k: Kit, root: T.Group, rail: boolean, name: string) {
  const { group, box, part, line, label } = k,
    car = group(root),
    doors: { door: T.Group; side: number }[] = [];
  const white = rail ? 0xdddfe5 : 0xf3f1dd,
    yellow = 0xffbf05,
    ink = 0x14232c,
    metal = 0x939ba2,
    skin = rail ? 0x165399 : 0x187657;
  const seat = upholstery(k, car, rail);
  box(car, rail ? 0x303953 : 0x757875, 0, -0.06, 1.6, 23, 0.14, 3.32);
  box(car, white, 0, 2.59, 1.6, 23, 0.16, 3.3);
  box(car, yellow, 0, 0.013, 0.09, 1.9, 0.011, 0.18);
  box(car, white, 0, 2.354, 0, 23, 0.395, 0.21);
  box(car, ink, 0, 2.334, 0.114, 1.85, 0.298, 0.059);
  label(
    car,
    name.toUpperCase(),
    0,
    2.334,
    0.146,
    1.75,
    0.21,
    "rgb(13,19,26)",
    rail ? "rgb(165,219,255)" : "rgb(255,178,38)",
  );
  label(
    car,
    name.toUpperCase(),
    0,
    2.345,
    -0.121,
    1.78,
    0.246,
    "rgb(23,27,30)",
    "rgb(255,185,64)",
  ).rotation.y = pi;
  for (const side of [-1, 1]) {
    const door = group(car);
    doors.push({ door, side });
    const colour = rail ? yellow : skin;
    box(door, colour, 0, 0.377, 0, 0.89, 0.75, 0.09);
    box(door, colour, 0, 2.04, 0, 0.89, 0.23, 0.09);
    for (const sign of [-1, 1]) box(door, ink, sign * 0.408, 1.08, 0, 0.08, 2.16, 0.107);
    for (const y of [0.769, 1.93]) box(door, ink, 0, y, 0, 0.84, 0.083, 0.114);
    box(door, yellow, 0, 1.15, 0, 0.76, 0.024, 0.059, true);
    box(door, ink, -side * 0.252, 0.81, 0.066, 0.135, 0.231, 0.06);
    part(door, "column", 0x8bd543, -side * 0.252, 0.82, 0.107, 0.09, 0.04, 0.09, pi / 2, 0, 0, true);
    box(car, white, side * 6.2, 0.47, -0.147, 10.55, 0.94, 0.15);
    box(car, skin, side * 6.2, 0.4, -0.241, 10.57, 0.799, 0.09);
    box(car, skin, side * 6.2, 2.42, -0.135, 10.6, 0.34, 0.1);
    box(car, white, side * 0.954, 1.1, -0.1, 0.15, 2.23, 0.22);
    box(car, ink, 11.44 * side, 1.25, 1.6, 0.15, 2.5, 3.25);
    for (const y of [0.3, 0.6, 1, 1.4, 1.8, 2.15]) box(car, metal, 11.35 * side, y, 1.6, 0.045, 0.024, 3.2);
    // Both sides have full-height windows and recessed lighting along the aisle.
    const wall = 1.6 + side * 1.63,
      aisle = 1.6 + side * 0.62;
    for (let j = -6; j <= 6; j++) {
      if (side < 0 && j === 0) continue;
      const x = j * 1.73;
      box(car, ink, x, 1.53, wall, 0.15, 1.39, 0.17);
      box(car, white, x, 1.53, wall - side * 0.077, 0.084, 1.39, 0.075);
    }
    for (const y of [0.909, 2.16])
      box(car, ink, side === -1 ? 6.2 : 0, y, wall, side === -1 ? 10.49 : 23, 0.084, 0.15);
    box(car, ink, -6.2, 0.91, -0.04, 10.5, 0.084, 0.15);
    box(car, ink, -6.2, 2.16, -0.04, 10.5, 0.084, 0.15);
    box(car, white, 0, 2.32, wall - side * 0.23, 23, 0.3, 0.49);
    for (let i = 0; i < 5; i++)
      box(car, 0x494f55, 0, 2.488, aisle + side * (0.13 + i * 0.034), 23, 0.026, 0.016);
    for (let j = -5; j <= 5; j++) {
      box(car, 0xfffbe6, j * 2, 2.48, aisle, 1.94, 0.034, 0.155, true);
      if (j % 2 === 0) line(car, metal, [j * 2, 2.22, aisle], [j * 2, 2.49, aisle], 0.038);
    }
    line(car, yellow, [-11, 2.22, aisle], [11, 2.22, aisle], 0.049);
    for (const f of [-1, 1]) {
      for (let row = 0; row < 8; row++) {
        const x = f * (1.54 + row * 1.23),
          facing = row % 2 === 0 ? f : -f;
        const back = x - facing * 0.25;
        box(car, rail ? 0x495466 : metal, x, 0.225, wall - side * 0.59, 0.35, 0.45, 0.83);
        for (let j = 0; j < 2; j++) {
          const z = wall - side * (0.35 + j * 0.49),
            priority = (row === 0 && side === -1) || row === 5;
          const base = priority ? 0xdc711e : rail ? 0x264687 : 0x467032;
          box(car, white, x, 0.415, z, 0.562, 0.116, 0.484);
          box(car, base, x, 0.48, z, 0.521, 0.077, 0.464);
          part(car, "box", white, back - facing * 0.092, 0.875, z, 0.099, 0.84, 0.48, 0, 0, 0.103 * facing);
          part(car, "box", base, back - facing * 0.065, 0.881, z, 0.113, 0.71, 0.447, 0, 0, 0.103 * facing);
          seat.patch(back, z, facing, priority);
          if (rail) part(car, "arch", yellow, back - 0.095 * facing, 1.264, z, 0.348, 0.273, 0.51, 0, pi / 2);
        }
        if (row % 2 === 0) {
          line(car, yellow, [x, 0.41, aisle + side * 0.091], [x, 1.59, aisle + side * 0.091], 0.045);
          line(car, yellow, [x, 1.59, aisle + side * 0.091], [x, 2.22, aisle], 0.045);
          box(car, ink, x, 1.42, aisle, 0.085, 0.12, 0.061);
          box(car, 0xd32f23, x, 1.42, aisle - side * 0.03, 0.058, 0.074, 0.04, true);
        }
      }
      line(car, yellow, [f * 1.07, 0.01, wall - side * 0.49], [f * 1.07, 2.33, wall - side * 0.49], 0.046);
      box(car, ink, f * 1.07, 1.13, wall - side * 0.49, 0.133, 0.32, 0.21);
      box(car, 0x98bf37, f * 1.07, 1.115, wall - side * 0.603, 0.127, 0.24, 0.023);
      box(car, 0x18273f, f * 1.07, 1.153, wall - side * 0.619, 0.086, 0.094, 0.01, true);
    }
    const display = label(
      car,
      name.toUpperCase(),
      side * 4.33,
      2.02,
      1.6,
      1.49,
      0.222,
      "rgb(16,25,35)",
      rail ? "rgb(162,215,255)" : "rgb(255,187,60)",
    );
    display.rotation.y = (-side * pi) / 2;
    box(car, ink, side * 4.4, 2.02, 1.6, 0.112, 0.284, 1.56);
    for (const j of [-1, 0, 1]) {
      line(car, ink, [j * 0.44, 2.21, aisle], [j * 0.44, 2.062, aisle], 0.026);
      part(car, "ring", yellow, j * 0.44, 2.002, aisle, 0.153, 0.161, 0.332, 0, pi / 2);
    }
  }
  for (const side of [-1, 1]) {
    // Dark window band, raised roof equipment and wrapping side panels.
    for (const y of [0.84, 2.21]) box(car, ink, side * 6.18, y, -0.27, 10.46, 0.15, 0.048);
    box(car, 0xe4ebe5, side * 6.18, 0.54, -0.275, 10.46, 0.25, 0.045);
    for (let n = 0; n < 6; n++) {
      box(car, ink, side * (1.05 + n * 1.729), 1.52, -0.19, 0.17, 1.39, 0.2);
      part(
        car,
        "box",
        rail ? 0x63a3d4 : 0x82c349,
        side * (2 + n * 1.64),
        0.47,
        -0.322,
        0.53,
        0.91,
        0.035,
        0,
        0,
        -0.52 * side,
      );
    }
    box(car, 0x535a5e, side * 6, 2.78, 1.63, 3.62, 0.33, 2.55);
    line(car, ink, [side * 0.2, 2.69, 1.6], [side * 1.5, 3.86, 1.6], 0.091);
    line(car, ink, [side * 1.5, 3.86, 1.6], [side * 0.5, 5.22, 1.6], 0.091);
  }
  box(car, ink, 0, 5.23, 1.6, 2.38, 0.1, 0.14);
  box(car, white, 0, 0.44, 3.22, 23, 0.9, 0.18);
  box(car, white, 0, 2.34, 3.22, 23, 0.36, 0.18);
  seat.finish();
  return (open: number) => {
    for (const { door, side } of doors) door.position.x = side * (0.446 + open * 0.895);
    return car;
  };
}
