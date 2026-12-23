import * as T from "three";
import { GLASS, type Kit } from "./model";

// Arched openings for masonry fronts. `rise` is 0 for a flat lintel, 1 for a
// round arch and more for a pointed one. `h` runs from the sill to the spring.
export type Opening = { x: number; y: number; w: number; h: number; rise: number };
export function row(from: number, to: number, count: number, y: number, w: number, h: number, rise: number): Opening[] {
  const step = (to - from) / count;
  return Array.from({ length: count }, (_, i) => ({ x: from + step * (i + 0.5), y, w, h, rise }));
}
function curve({ x, y, w, h, rise }: Opening, grow: number, steps = 7) {
  const r = w / 2,
    top = y + h;
  if (!rise) return [[x - r - grow, top + grow], [x + r + grow, top + grow]].map(([a, b]) => new T.Vector2(a, b));
  const R = r * rise,
    end = Math.acos((r - R) / (R + grow));
  const left = Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI + ((end - Math.PI) * i) / steps;
    return [R - r + (R + grow) * Math.cos(a), (R + grow) * Math.sin(a)];
  });
  return [...left.map(([a, b]) => new T.Vector2(x + a, top + b)), ...left.reverse().map(([a, b]) => new T.Vector2(x - a, top + b))];
}
export function crown({ y, w, h, rise }: Opening) {
  const r = w / 2,
    R = r * rise;
  return y + h + (rise ? Math.sqrt(R * R - (R - r) ** 2) : 0);
}
const outline = (points: T.Vector2[]) => new T.Shape(points);

type Front = {
  x: [number, number];
  y: [number, number];
  z: number;
  wall: number;
  openings: Opening[];
  ring: number; // moulding around each opening
  second?: number; // alternate voussoirs
  thick?: number;
  shaft?: number; // slender columns between openings
  sash?: number;
  glow?: number;
};
// One wall with its openings cut out, glazing set back behind it and carved
// arches standing proud of it.
export function front({ box, part, shape }: Kit, g: T.Group, f: Front) {
  const { x, y, z, openings, thick = 0.17 } = f;
  const wall = outline([[x[0], y[0]], [x[1], y[0]], [x[1], y[1]], [x[0], y[1]]].map(([a, b]) => new T.Vector2(a, b)));
  for (const o of openings)
    wall.holes.push(new T.Path([new T.Vector2(o.x - o.w / 2, o.y), ...curve(o, 0), new T.Vector2(o.x + o.w / 2, o.y)]));
  const cut = (shapes: T.Shape | T.Shape[], c: number, depth: number, at: number) =>
    shape(g, c, new T.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, at));
  cut(wall, f.wall, 0.55, z - 0.55);
  const rings: T.Shape[][] = [[], []];
  for (const o of openings) {
    const outer = curve(o, thick),
      inner = curve(o, 0);
    if (!f.second) rings[0].push(outline([...outer, ...inner.reverse()]));
    else
      for (let i = 0; i < outer.length - 1; i++)
        rings[i % 2].push(outline([outer[i], outer[i + 1], inner[i + 1], inner[i]]));
    const top = crown(o),
      sash = f.sash ?? 0x3a2620;
    box(g, f.glow ?? GLASS | 0x2c3b46, o.x, (o.y + top) / 2, z - 0.42, o.w + 0.1, top - o.y + 0.1, 0.04, !!f.glow);
    box(g, sash, o.x, (o.y + top) / 2, z - 0.36, 0.06, top - o.y, 0.05);
    box(g, sash, o.x, o.y + o.h * 0.56, z - 0.36, o.w, 0.07, 0.06);
    for (const s of [-1, 1]) box(g, sash, o.x + s * (o.w / 2 - 0.03), o.y + o.h / 2, z - 0.36, 0.07, o.h, 0.07);
    if (o.y > 1) box(g, f.ring, o.x, o.y - 0.06, z + 0.05, o.w + 0.34, 0.12, 0.26);
    if (f.shaft)
      for (const s of [-1, 1]) {
        const px = o.x + s * (o.w / 2 + 0.08);
        part(g, "rod", f.shaft, px, o.y + o.h / 2, z + 0.02, 0.13, o.h, 0.13);
        part(g, "stub", f.ring, px, o.y + o.h - 0.05, z + 0.03, 0.26, 0.2, 0.24, Math.PI);
        part(g, "stub", f.ring, px, o.y + 0.07, z + 0.03, 0.22, 0.14, 0.22);
      }
  }
  cut(rings[0], f.ring, 0.13, z);
  if (f.second) cut(rings[1], f.second, 0.12, z);
}
