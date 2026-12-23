import type { Sky } from "./sky";

// Everything that differs between stops: light, footpaths and the final view.
// The parked tram's open door is at x = 0, z = 21. Streets lie towards -z.
type Point = [x: number, z: number];
export type Plan = {
  sky: Sky;
  haze: [colour: number, density: number];
  sun: { colour: number; power: number; from: [number, number, number]; painted?: [number, number, number] };
  fill: { sky: number; ground: number; power: number };
  walk: Point[]; // from the door to where he stops
  speed: number;
  view: { eye: [number, number, number]; look: [number, number, number]; fov: number };
  gaze: number;
  shade?: { reach: number; centre: [number, number, number] }; // area the sun casts shadows in
};
export const plans: Plan[] = [
  {
    sky: { zenith: 0x2f6fb5, mid: 0x7db3dd, horizon: 0xf4dcc0, cloud: 0xfff6ea, cover: 0.52, sun: 0xffc98a },
    haze: [0xd9d3cc, 0.0042],
    sun: { colour: 0xffdcae, power: 3.3, from: [-24, 22, 25] },
    fill: { sky: 0xcfe2f6, ground: 0xa08a78, power: 0.75 },
    walk: [[0, 14.7]],
    speed: 3.4,
    view: { eye: [-0.95, 1.62, 17.7], look: [0.6, 9.6, -17], fov: 60 },
    shade: { reach: 46, centre: [2, 6, -14] },
    gaze: 1,
  },
  {
    sky: { zenith: 0x3f7fc0, mid: 0x93c3e6, horizon: 0xe6eff3, cloud: 0xffffff, cover: 0.6, sun: 0xfff0d2 },
    haze: [0xd5dfe6, 0.0036],
    sun: { colour: 0xfff1d8, power: 3, from: [-20, 34, 26] },
    fill: { sky: 0xe3effa, ground: 0xb3a596, power: 0.95 },
    walk: [
      [0, 14.6],
      [0, 8],
      [0, 2.3],
    ],
    speed: 5.2,
    view: { eye: [-1, 1.95, 5.8], look: [-0.4, 1.1, -16], fov: 68 },
    shade: { reach: 40, centre: [0, 0, -10] },
    gaze: 0.45,
  },
  {
    sky: { zenith: 0x3478bd, mid: 0x86b9e0, horizon: 0xf3e4cd, cloud: 0xfffbf3, cover: 0.5, sun: 0xffdfae },
    haze: [0xdcd8cf, 0.005],
    sun: { colour: 0xffe3b9, power: 3.2, from: [22, 24, 20] },
    fill: { sky: 0xd5e6f6, ground: 0xa8947e, power: 0.8 },
    walk: [[0, 14.7]],
    speed: 3.4,
    view: { eye: [-0.95, 1.5, 17.7], look: [0, 7.1, 0], fov: 65 },
    shade: { reach: 34, centre: [0, 4, 2] },
    gaze: 0.7,
  },
  {
    sky: { zenith: 0x37457f, mid: 0xb5789b, horizon: 0xffb27a, cloud: 0xffb49b, cover: 0.56, sun: 0xff9a55 },
    haze: [0xd89a86, 0.0026],
    sun: { colour: 0xffb27a, power: 2.7, from: [-26, 15, 24], painted: [0.55, 0.14, -1] },
    fill: { sky: 0xd9c0dd, ground: 0x7c6474, power: 1 },
    walk: [
      [0, 14],
      [0, 6],
      [0, -14.6],
    ],
    speed: 7.2,
    view: { eye: [-1.45, 2.3, -11.7], look: [1.5, -5.4, -60], fov: 66 },
    gaze: -0.5,
  },
  {
    sky: { zenith: 0x0b1130, mid: 0x27336b, horizon: 0x8a6283, cloud: 0x5d5a86, cover: 0.5, sun: 0x6f7fc4 },
    haze: [0x4a4668, 0.0065],
    // Street and flood lighting, thrown over the tram towards the colonnade
    sun: { colour: 0xffc487, power: 2.1, from: [-11, 15, 26] },
    fill: { sky: 0x7584c4, ground: 0x6d5163, power: 0.75 },
    walk: [[0, 14.7]],
    speed: 3.4,
    view: { eye: [-0.95, 1.5, 17.7], look: [-3.2, 6.6, 0], fov: 62 },
    shade: { reach: 36, centre: [-3, 5, -2] },
    gaze: 0.8,
  },
];
