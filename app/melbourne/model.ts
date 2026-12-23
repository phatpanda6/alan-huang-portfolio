import * as T from "three";
import { type Cast, crowds } from "./people";

// Unit-sized parts share geometry. Static scenery is batched once per stop.
export type Kind =
  | "box"
  | "column"
  | "ball"
  | "rock"
  | "cone"
  | "cap"
  | "ring"
  | "arch"
  | "wedge"
  | "pill"
  | "loop"
  | "bead"
  | "stub"
  | "rod"
  | "hoop"
  | "leaves";
export const pi = Math.PI;
// A surface finish travels in the byte above a part's colour: BRICK | 0x984127.
export const BRICK = 1 << 24,
  STONE = 2 << 24,
  GLASS = 3 << 24,
  METAL = 4 << 24,
  PAVE = 5 << 24,
  PAINT = 6 << 24,
  LEAF = 7 << 24;

// Courses, slabs, grain and weathering are drawn in the shader from each part's
// position, so they need no image downloads and never stretch with the part.
function finishes(material: T.MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        attribute float finish;
        varying float vFinish;
        varying vec3 vSpot;
        varying vec3 vFace;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vFinish = finish;
        mat3 span = mat3(instanceMatrix);
        vec3 size = vec3(dot(span[0], span[0]), dot(span[1], span[1]), dot(span[2], span[2]));
        vSpot = (instanceMatrix * vec4(position, 1.0)).xyz;
        vFace = span * (normal / size);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying float vFinish;
        varying vec3 vSpot;
        varying vec3 vFace;
        float hash2(vec2 p) {
          p = fract(p * vec2(0.1031, 0.1137));
          p += dot(p, p.yx + 33.33);
          return fract((p.x + p.y) * p.x * 7.13);
        }
        float cloud(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x),
            mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
        }
        // Returns joint strength in x and a random value for each block in y.
        vec2 courses(vec2 p, vec2 block, float joint, float bond) {
          vec2 q = p / block;
          q.x += bond * mod(floor(q.y), 2.0);
          vec2 e = min(fract(q), 1.0 - fract(q)) * block;
          vec2 w = fwidth(p) + 0.0001;
          vec2 g = 1.0 - smoothstep(vec2(joint) - w * 0.5, vec2(joint) + w * 0.5, e);
          float fade = 1.0 - smoothstep(0.22, 0.6, max(w.x / block.x, w.y / block.y));
          return vec2(max(g.x, g.y) * fade, mix(0.5, hash2(floor(q) + 3.7), fade));
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 face = abs(normalize(vFace));
        vec2 spot = face.y > 0.7 ? vSpot.xz : face.x > face.z ? vSpot.zy : vSpot.xy;
        int kind = int(vFinish + 0.5);
        float weather = cloud(spot * 0.55) * 0.6 + cloud(spot * 2.3) * 0.4;
        float grainFade = 1.0 - smoothstep(0.01, 0.05, max(fwidth(spot.x), fwidth(spot.y)));
        float grain = (cloud(spot * 46.0) - 0.5) * grainFade;
        if (kind == 0) diffuseColor.rgb *= 0.95 + 0.08 * weather + 0.05 * grain;
        else if (kind == 1) {
          vec2 b = courses(spot, vec2(0.23, 0.08), 0.006, 0.5);
          diffuseColor.rgb *= 0.78 + 0.36 * b.y + 0.1 * grain;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.33, 0.26), b.x * 0.62);
          diffuseColor.rgb *= 0.86 + 0.24 * weather;
        } else if (kind == 2) {
          vec2 b = courses(spot, vec2(0.86, 0.4), 0.011, 0.5);
          diffuseColor.rgb *= (0.93 + 0.1 * b.y + 0.12 * grain) * (0.84 + 0.25 * weather);
          diffuseColor.rgb *= 1.0 - 0.34 * b.x;
        } else if (kind == 5) {
          vec2 b = courses(spot, vec2(0.9, 0.6), 0.007, 0.5);
          diffuseColor.rgb *= (0.86 + 0.22 * b.y + 0.22 * grain) * (0.88 + 0.2 * weather);
          diffuseColor.rgb *= 1.0 - 0.42 * b.x;
        } else if (kind == 7) diffuseColor.rgb *= 0.62 + 0.75 * cloud(spot * 7.0);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        if (kind == 3) roughnessFactor = 0.07;
        else if (kind == 4) roughnessFactor = 0.3;
        else if (kind == 5) roughnessFactor = 0.72 + 0.2 * grain;
        else if (kind == 6) roughnessFactor = 0.26;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
        if (kind == 3) metalnessFactor = 0.72;
        else if (kind == 4) metalnessFactor = 0.85;`,
      );
  };
}
export function randoms(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
// A ball of small leaves whose shading follows the ball, not each leaf.
function foliage() {
  const position: number[] = [],
    normal: number[] = [],
    uv: number[] = [],
    rng = randoms(9);
  const v = new T.Vector3(),
    out = new T.Vector3(),
    spin = new T.Euler();
  for (let i = 0; i < 46; i++) {
    out.set(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
    const far = 0.22 + 0.3 * Math.cbrt(rng());
    spin.set(rng() * 6, rng() * 6, rng() * 6);
    const leaf = [[-0.1, 0], [0, -0.055], [0.12, 0], [0, 0.055]].map(([x, y]) => v.set(x, y, 0).applyEuler(spin).addScaledVector(out, far).toArray());
    for (const j of [0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0]) {
      position.push(...leaf[j]);
      normal.push(out.x, out.y + 0.25, out.z);
      uv.push(0, 0);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  return g;
}
export function model(cast: Cast) {
  const crowd = crowds(cast);
  const geometries = {
    box: new T.BoxGeometry(),
    column: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ball: new T.SphereGeometry(0.5, 18, 12),
    rock: new T.DodecahedronGeometry(0.53, 0),
    cone: new T.CylinderGeometry(0.04, 0.5, 1, 12),
    cap: new T.SphereGeometry(0.5, 32, 16, 0, 2 * pi, 0, pi / 2),
    ring: new T.TorusGeometry(0.47, 0.03, 6, 24),
    arch: new T.TorusGeometry(0.47, 0.03, 6, 30, pi),
    wedge: new T.CylinderGeometry(0.5, 0.5, 1, 3),
    pill: new T.CapsuleGeometry(0.5, 1, 6, 14).scale(1, 0.5, 1),
    // The soft strap on a tram handle.
    loop: new T.TorusGeometry(0.42, 0.075, 8, 22),
    // Low-detail forms for crowds and distant fittings.
    bead: new T.SphereGeometry(0.5, 8, 6),
    leaves: foliage(),
    hoop: new T.TorusGeometry(0.42, 0.075, 5, 12),
    stub: new T.CylinderGeometry(0.42, 0.5, 1, 8),
    rod: new T.CylinderGeometry(0.5, 0.5, 1, 8, 1, true),
  };
  const solid = new T.MeshStandardMaterial({ roughness: 0.84 });
  finishes(solid);
  const light = new T.MeshBasicMaterial({ toneMapped: false });
  const buffers = new Map<T.Group, Map<T.BufferGeometry, Map<boolean, Array<[T.Matrix4, number]>>>>();
  const board = new T.PlaneGeometry();
  const temp = new T.Object3D();
  const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
  function part(
    p: T.Group,
    k: Kind,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    lit = false,
  ) {
    const geometry = geometries[k];
    if (!buffers.has(p)) buffers.set(p, new Map());
    const byShape = buffers.get(p)!;
    if (!byShape.has(geometry)) byShape.set(geometry, new Map());
    const byMat = byShape.get(geometry)!;
    if (!byMat.has(lit)) byMat.set(lit, []);
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(rx, ry, rz);
    temp.updateMatrix();
    byMat.get(lit)!.push([temp.matrix.clone(), c]);
  }
  function box(
    p: T.Group,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    lit = false,
  ) {
    part(p, "box", c, x, y, z, w, h, d, 0, 0, 0, lit);
  }
  function line(p: T.Group, c: number, a: number[], b: number[], width: number, lit = false) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b);
    const dir = end.clone().sub(start),
      mid = start.lerp(end, 0.5);
    const e = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()),
    );
    part(p, width < 0.3 ? "rod" : "column", c, mid.x, mid.y, mid.z, width, dir.length(), width, e.x, e.y, e.z, lit);
  }
  function label(
    p: T.Group,
    txt: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg: string,
  ) {
    const el = document.createElement("canvas");
    el.width = w < 0.5 ? 128 : w < 2 ? 512 : 1024;
    el.height = Math.max(64, Math.round((el.width * h) / w));
    const ctx = el.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, el.width, el.height);
    ctx.fillStyle = fg;
    ctx.font = "bold " + el.height * 0.68 + "px Arial";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(txt, el.width / 2, el.height * 0.53, el.width * 0.95);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const mesh = new T.Mesh(board, new T.MeshBasicMaterial({ map, toneMapped: false }));
    mesh.userData.label = true;
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, 1);
    p.add(mesh);
    return mesh;
  }
  // A one-off form, such as a wall with an arched opening, in the shared finishes.
  function shape(p: T.Group, c: number, geometry: T.BufferGeometry) {
    const mesh = new T.InstancedMesh(geometry, solid, 1);
    mesh.setMatrixAt(0, new T.Matrix4());
    mesh.setColorAt(0, new T.Color(c & 0xffffff));
    geometry.setAttribute("finish", new T.InstancedBufferAttribute(new Float32Array([c >>> 24]), 1));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.own = true;
    p.add(mesh);
    return mesh;
  }
  function wipe(mesh: T.Object3D) {
    if (!(mesh instanceof T.Mesh)) return;
    if (mesh.userData.own) {
      mesh.geometry.dispose();
      (mesh as T.InstancedMesh).dispose();
      return;
    }
    if (mesh.userData.custom) mesh.geometry.dispose();
    if (mesh.userData.custom || mesh.userData.label) {
      mesh.material.map?.dispose();
      mesh.material.dispose();
    }
    if (mesh instanceof T.InstancedMesh) {
      // Leave the shared unit shape on the GPU and release this batch's finish.
      mesh.geometry.index = null;
      for (const name of ["position", "normal", "uv", "bones", "weights", "dye"]) mesh.geometry.deleteAttribute(name);
      mesh.geometry.dispose();
      mesh.dispose();
    }
  }
  // Custom surfaces (roof, seat fabric, crowd) share the same lifetime as a stop.
  function surface(parent: T.Group, geometry: T.BufferGeometry, material: T.Material) {
    const mesh = new T.Mesh(geometry, material);
    mesh.userData.custom = true;
    parent.add(mesh);
    return mesh;
  }
  function bake() {
    const color = new T.Color();
    for (const [p, shapes] of buffers)
      for (const [geo, mats] of shapes)
        for (const [lit, list] of mats) {
          // Attributes are shared with the unit shape. Only the finish differs.
          const shape = new T.BufferGeometry();
          shape.index = geo.index;
          for (const name of ["position", "normal", "uv"]) shape.setAttribute(name, geo.getAttribute(name));
          const kinds = new Float32Array(list.length);
          const mesh = new T.InstancedMesh(shape, lit ? light : solid, list.length);
          mesh.castShadow = !lit && !p.userData.flat;
          mesh.receiveShadow = !lit;
          list.forEach(([matrix, c], i) => {
            mesh.setMatrixAt(i, matrix);
            mesh.setColorAt(i, color.setHex(c & 0xffffff));
            kinds[i] = c >>> 24;
          });
          shape.setAttribute("finish", new T.InstancedBufferAttribute(kinds, 1));
          p.add(mesh);
        }
    buffers.clear();
    crowd.bake();
  }
  function clear(root: T.Object3D) {
    root.traverse(wipe);
    root.removeFromParent();
    root.clear();
  }
  function dispose() {
    solid.dispose();
    light.dispose();
    board.dispose();
    Object.values(geometries).forEach((g) => g.dispose());
  }
  return { crowd, geometries, solid, surface, shape, box, part, group, line, label, wipe, bake, clear, dispose };
}
export type Kit = ReturnType<typeof model>;
