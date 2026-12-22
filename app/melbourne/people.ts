import * as T from "three";
import { type Kind, type Kit, randoms } from "./model";

const coats = [0x23324a, 0x4a4f57, 0x7a3f35, 0x9b8a72, 0x2f5a52, 0x1d1f25, 0xb7b0a3, 0x6d2f45, 0x3f6d95, 0xc79b45],
  skins = [0xd9a27e, 0xb97a55, 0x8a5a3c, 0xe6b999, 0x6b4430],
  hairs = [0x18120f, 0x3b291d, 0x6d4d2f, 0x8b8781, 0xa8824f];

// Low-detail Melburnians for footpaths, platforms and tram seats.
export function people({ part }: Kit, seed: number) {
  const rng = randoms(seed),
    pick = <V>(list: V[]) => list[Math.floor(rng() * list.length)];
  return (p: T.Group, x: number, y: number, z: number, turn: number, pose: "stand" | "walk" | "sit" = "stand") => {
    const at = new T.Vector3(x, y, z),
      up = new T.Vector3(0, 1, 0),
      size = 0.94 + rng() * 0.12;
    const put = (kind: Kind, c: number, lx: number, ly: number, lz: number, w: number, h: number, d: number, rx = 0, rz = 0) => {
      const v = new T.Vector3(lx, ly, lz).multiplyScalar(size).applyAxisAngle(up, turn).add(at);
      // Lean around the figure's own axes, then turn it.
      const e = new T.Euler().setFromQuaternion(
        new T.Quaternion().setFromAxisAngle(up, turn).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz))),
      );
      part(p, kind, c, v.x, v.y, v.z, w * size, h * size, d * size, e.x, e.y, e.z);
    };
    const coat = pick(coats),
      skin = pick(skins),
      trousers = pick([0x20252f, 0x35405a, 0x57524c, 0x17181c]),
      base = pose === "sit" ? 0.5 : 0.86,
      stride = pose === "walk" ? 0.34 : 0.03;
    for (const s of [-1, 1])
      if (pose === "sit") {
        put("stub", trousers, s * 0.1, 0.52, -0.2, 0.17, 0.46, 0.18, Math.PI / 2);
        put("stub", trousers, s * 0.1, 0.27, -0.41, 0.14, 0.5, 0.15);
      } else {
        put("stub", trousers, s * 0.1, 0.46, -s * stride * 0.42, 0.17, 0.86, 0.19, s * stride);
        put("bead", 0x1b1a1a, s * 0.1, 0.05, -s * stride * 0.9 - 0.04, 0.12, 0.1, 0.28);
      }
    put("torso", coat, 0, base + 0.28, 0, 0.47, 0.64, 0.29);
    put("bead", skin, 0, base + 0.71, -0.012, 0.18, 0.24, 0.205);
    put("bead", pick(hairs), 0, base + 0.745, 0.024, 0.205, 0.22, 0.21);
    if (rng() < 0.3) put("bead", pick(hairs), 0, base + 0.6, 0.06, 0.2, 0.32, 0.14);
    for (const s of [-1, 1]) {
      put("stub", coat, s * 0.25, base + 0.26, s * stride * 0.3 - 0.02, 0.12, 0.54, 0.14, -s * stride * 0.9 + 0.08, s * 0.07);
      put("bead", skin, s * 0.275, base - 0.03, s * stride * 0.55 - 0.05, 0.085, 0.12, 0.09);
    }
    if (pose !== "sit" && rng() < 0.35) put("pill", pick(coats), 0, base + 0.3, 0.2, 0.3, 0.44, 0.17);
  };
}
