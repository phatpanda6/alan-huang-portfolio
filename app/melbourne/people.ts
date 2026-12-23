import * as T from "three";
import { randoms } from "./model";
import { joints, type Pose, solver } from "./pose";

// Realistic figures, assembled from MakeHuman's public domain bodies and
// clothes. Each has three levels of detail. Poses are worked out once, stored
// in a texture and replayed on the GPU, so a crowd costs a few draw calls.
type Level = { n: number; t: number; pos: number; nor: number; uv: number; bi: number; bw: number; idx: number };
type Record = { name: string; joints: number[]; height: number; lods: Level[] };
type Body = Record & { shapes: T.BufferGeometry[]; row: number };
export type Cast = Awaited<ReturnType<typeof loadCast>>;

const PI = Math.PI,
  wide = joints * 3;
// Undo the planar delta coding that keeps the download small.
function unpack(view: ArrayBufferView & ArrayLike<number>, k: number, scale: number) {
  const n = view.length / k,
    out = new Float32Array(view.length);
  const Kind = view.constructor as Uint16ArrayConstructor;
  const sum = new Kind(1);
  for (let c = 0; c < k; c++) {
    sum[0] = 0;
    for (let i = 0; i < n; i++) {
      sum[0] += view[c * n + i];
      out[i * k + c] = sum[0] / scale;
    }
  }
  return out;
}
function shape(data: ArrayBuffer, base: number, l: Level) {
  const g = new T.BufferGeometry();
  const nor = unpack(new Int8Array(data, base + l.nor, l.n * 4), 4, 127),
    normal = new Float32Array(l.n * 3),
    dye = new Float32Array(l.n);
  for (let i = 0; i < l.n; i++) {
    normal.set(nor.subarray(i * 4, i * 4 + 3), i * 3);
    dye[i] = nor[i * 4 + 3];
  }
  const set = (name: string, a: Float32Array, k: number) => g.setAttribute(name, new T.BufferAttribute(a, k));
  set("position", unpack(new Int16Array(data, base + l.pos, l.n * 3), 3, 16000), 3);
  set("normal", normal, 3);
  set("uv", unpack(new Uint16Array(data, base + l.uv, l.n * 2), 2, 65535), 2);
  set("bones", unpack(new Uint8Array(data, base + l.bi, l.n * 4), 4, 1), 4);
  set("weights", unpack(new Uint8Array(data, base + l.bw, l.n * 4), 4, 255), 4);
  set("dye", dye, 1);
  g.setIndex(new T.BufferAttribute(new Uint16Array(unpack(new Uint16Array(data, base + l.idx, l.t), 1, 1)), 1));
  return g;
}

// A beanie or scarf cut to fit one person and tied to their joints.
function knit(body: Body, kind: "beanie" | "scarf") {
  const pos = body.shapes[0].getAttribute("position"),
    [, neckY, neckZ] = body.joints.slice(12, 15),
    headY = body.joints[16];
  const box = new T.Box3(),
    v = new T.Vector3();
  for (let i = 0; i < pos.count; i++) if (v.fromBufferAttribute(pos, i).y > headY + 0.1 && Math.abs(v.x) < 0.14) box.expandByPoint(v);
  const top = box.max.y,
    deep = Math.min(0.13, (box.max.z - box.min.z) / 2),
    half = Math.min(0.105, (box.max.x - box.min.x) / 2);
  const list: T.BufferGeometry[] = [];
  if (kind === "beanie") {
    const dome = new T.SphereGeometry(1, 14, 7, 0, 2 * PI, 0, PI * 0.52);
    list.push(dome.scale(half + 0.012, 0.14, deep + 0.014).translate(0, top - 0.124, (box.max.z + box.min.z) / 2));
    list.push(new T.SphereGeometry(0.036, 8, 6).translate(0, top + 0.03, (box.max.z + box.min.z) / 2));
  } else {
    list.push(new T.TorusGeometry(0.083, 0.036, 7, 16).rotateX(PI / 2 - 0.25).scale(1, 1.25, 1).translate(0, neckY + 0.02, neckZ - 0.012));
    list.push(new T.BoxGeometry(0.1, 0.36, 0.024, 1, 3).rotateX(-0.08).translate(0.05, neckY - 0.2, neckZ - 0.155));
  }
  const g = new T.BufferGeometry(),
    all = { position: [] as number[], normal: [] as number[], uv: [] as number[], bones: [] as number[], weights: [] as number[], dye: [] as number[] },
    index: number[] = [];
  let base = 0;
  for (const part of list) {
    const p = part.getAttribute("position");
    all.position.push(...p.array);
    all.normal.push(...part.getAttribute("normal").array);
    for (let i = 0; i < p.count; i++) {
      const low = kind === "scarf" && p.getY(i) < neckY - 0.03;
      all.uv.push(0, 0);
      all.bones.push(kind === "beanie" ? 5 : low ? 3 : 4, 0, 0, 0);
      all.weights.push(1, 0, 0, 0);
      all.dye.push(2);
    }
    index.push(...Array.from(part.index!.array, (i) => i + base));
    base += p.count;
    part.dispose();
  }
  for (const [name, a] of Object.entries(all))
    g.setAttribute(name, new T.BufferAttribute(new Float32Array(a), a.length / base));
  g.setIndex(index);
  return g;
}

// Every clip starts at its own row. The last row repeats the first.
const still = { phase: 0, step: 0.72, pace: 0, run: 0 };
const wave = (u: number) => u * 2 * PI;
const both = (lift: number, out: number, bend: number) => [0, 1].map(() => ({ lift, out, bend, weight: 1 }));
const clips = {
  walk: [32, (u) => ({ ...still, phase: u * 2, pace: 1, time: 0 })],
  run: [24, (u) => ({ ...still, phase: u * 2, step: 1.55, pace: 1, run: 1, time: 0 })],
  stand: [16, (u) => ({ ...still, time: 0, nod: 0.03 * Math.sin(wave(u)), turn: 0.35 * Math.sin(wave(u)) })],
  phone: [8, (u) => ({ ...still, time: 0, nod: -0.42, turn: 0.04 * Math.sin(wave(u)), arms: [{ lift: 0.02, out: 0.13, bend: 0.2, weight: 1 }, { lift: 0.42, out: 0.1, bend: 1.75, weight: 1 }] })],
  sit: [16, (u) => ({ ...still, time: 0, sit: 0.47, nod: -0.05 + 0.04 * Math.sin(wave(u)), turn: 0.3 * Math.sin(wave(u)) })],
  read: [8, (u) => ({ ...still, time: 0, sit: 0.47, nod: -0.45, turn: 0.04 * Math.sin(wave(u)), arms: both(0.42, 0.1, 1.55) })],
  cheer: [16, (u) => ({ ...still, time: 0, nod: 0.1, arms: both(2.6 + 0.16 * Math.sin(wave(u)), 0.3, 0.35 + 0.2 * Math.sin(wave(u))) })],
  roar: [16, (u) => ({ ...still, time: 0, sit: 0.47, nod: 0.12, arms: both(2.5 + 0.2 * Math.sin(wave(u)), 0.3, 0.5 + 0.25 * Math.sin(wave(u))) })],
  mark: [8, () => ({ ...still, time: 0, nod: 0.5, leap: 1, arms: both(2.75, 0.12, 0.25) })],
} satisfies { [name: string]: [number, (u: number) => Pose] };
export type Clip = keyof typeof clips;
const starts = {} as { [name in Clip]: number };
let rows = 0;
for (const name of Object.keys(clips) as Clip[]) {
  starts[name] = rows;
  rows += clips[name][0] + 1;
}

const figure = /* glsl */ `
  attribute vec4 bones;
  attribute vec4 weights;
  attribute float dye;
  attribute vec4 clip; // first row, rows, cycles a second, offset
  attribute vec3 route; // metres each way, seconds there and back, offset
  attribute vec3 tint;
  uniform sampler2D poses;
  uniform float clock;
  varying vec3 vTint;
  varying float vDye;
  mat4 body;
  vec4 cell(float column, float row) {
    return texture2D(poses, vec2(column + 0.5, row + 0.5) / vec2(textureSize(poses, 0)));
  }
  void solve() {
    float beat = clip.y > 0.0 ? fract(clock * clip.z + clip.w) * clip.y : 0.0;
    mat4 rowsOf = mat4(0.0);
    for (int i = 0; i < 4; i++) {
      float w = weights[i], b = bones[i] * 3.0;
      if (w == 0.0) continue;
      rowsOf[0] += w * cell(b, clip.x + beat);
      rowsOf[1] += w * cell(b + 1.0, clip.x + beat);
      rowsOf[2] += w * cell(b + 2.0, clip.x + beat);
    }
    rowsOf[3] = vec4(0, 0, 0, 1);
    body = transpose(rowsOf);
    vTint = tint;
    vDye = dye;
    if (route.x > 0.0) {
      // Walk to the end, turn round and come back.
      float s = fract(clock / route.y + route.z) * 2.0, e = min(0.4, 0.5 / route.x);
      float a = 3.14159265 * (smoothstep(-e, e, s) + smoothstep(1.0 - e, 1.0 + e, s) + smoothstep(2.0 - e, 2.0 + e, s));
      float along = ((s < 1.0 ? s : 2.0 - s) - 0.5) * route.x;
      float c = cos(a), n = sin(a);
      body = mat4(c, 0, -n, 0, 0, 1, 0, 0, n, 0, c, 0, 0, 0, along, 1) * body;
    }
  }`;
type Shader = Parameters<T.Material["onBeforeCompile"]>[0];
type Uniforms = { [name: string]: T.IUniform };
export function dress(material: T.Material, uniforms: Uniforms) {
  material.onBeforeCompile = (shader: Shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\n" + figure)
      .replace("void main() {", "void main() {\n solve();")
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n objectNormal = mat3(body) * objectNormal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed = (body * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\n varying vec3 vTint;\n varying float vDye;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        if (vDye > 1.5) diffuseColor = vec4(vTint, 1.0);
        else diffuseColor.rgb *= mix(vec3(1.0), vTint, clamp(vDye, 0.0, 1.0));`,
      );
  };
  return material;
}
export function outfit(map: T.Texture, uniforms: Uniforms) {
  const look = { map, alphaTest: 0.45, side: T.DoubleSide };
  return {
    cloth: dress(new T.MeshStandardMaterial({ ...look, roughness: 0.82 }), uniforms),
    shade: dress(new T.MeshDepthMaterial({ ...look }), uniforms),
  };
}

const folder = "/melbourne/";
async function picture(name: string) {
  const map = await new T.TextureLoader().loadAsync(folder + name);
  map.flipY = false;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
async function figures() {
  const file = await fetch(folder + "people.bin");
  if (!file.ok || !file.body) throw new Error("People did not load");
  return new Response(file.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}
export async function loadCast() {
  const [data, own, crowd] = await Promise.all([figures(), picture("alan.webp"), picture("crowd.webp")]);
  const length = new DataView(data).getUint32(0, true),
    list = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length))) as Record[];
  const bodies: Body[] = list.map((r, i) => ({ ...r, row: (i - 1) * rows, shapes: r.lods.map((l) => shape(data, 4 + length, l)) }));
  const [hero, ...others] = bodies;
  const film = new Uint16Array(others.length * rows * wide * 4),
    half = T.DataUtils.toHalfFloat;
  others.forEach((body) => {
    const solve = solver(body.joints);
    for (const name of Object.keys(clips) as Clip[]) {
      const [n, pose] = clips[name];
      for (let i = 0; i <= n; i++) {
        const bones = solve(pose((i % n) / n)),
          from = (body.row + starts[name] + i) * wide * 4;
        for (let j = 0; j < bones.length; j++) film[from + j] = half(bones[j]);
      }
    }
  });
  const poses = new T.DataTexture(film, wide, others.length * rows, T.RGBAFormat, T.HalfFloatType);
  poses.magFilter = poses.minFilter = T.LinearFilter;
  poses.needsUpdate = true;
  const clock = { value: 0 };
  const wear = outfit(crowd, { poses: { value: poses }, clock });
  const extras = new Map<string, T.BufferGeometry>();
  const extra = (n: number, kind: "beanie" | "scarf") => {
    const key = n + kind;
    if (!extras.has(key)) extras.set(key, knit(others[n], kind));
    return extras.get(key)!;
  };
  function dispose() {
    for (const m of [wear.cloth, wear.shade, own, crowd, poses]) m.dispose();
    for (const b of bodies) b.shapes.forEach((g) => g.dispose());
    extras.forEach((g) => g.dispose());
  }
  return { hero, own, others, clock, wear, extra, dispose };
}

type One = { matrix: T.Matrix4; clip: number[]; route: number[]; tint: T.Color };
const shared = ["position", "normal", "uv", "bones", "weights", "dye"];
export function batch(parent: T.Object3D, g: T.BufferGeometry, wear: Cast["wear"], list: One[], shadows = true) {
  const own = new T.BufferGeometry();
  own.index = g.index;
  for (const name of shared) own.setAttribute(name, g.getAttribute(name));
  const add = (name: string, k: number, of: (o: One) => number[]) =>
    own.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(list.flatMap(of)), k));
  add("clip", 4, (o) => o.clip);
  add("route", 3, (o) => o.route);
  add("tint", 3, (o) => o.tint.toArray());
  const mesh = new T.InstancedMesh(own, wear.cloth, list.length);
  list.forEach((o, i) => mesh.setMatrixAt(i, o.matrix));
  mesh.customDepthMaterial = wear.shade;
  mesh.castShadow = shadows;
  mesh.receiveShadow = true;
  // People walk out of the bounds of their first position.
  mesh.frustumCulled = false;
  parent.add(mesh);
  return mesh;
}

const coats = [0x2c4a78, 0x59616b, 0x9a4a3c, 0xc7b18f, 0x3d7467, 0x2a2d36, 0xe4ddcf, 0x8a3b57, 0x5a86b4, 0xd8a94e, 0xf1eee6, 0x40474f];
export const player = 11;
type Options = { range?: number; speed?: number; tint?: number; scarf?: number; beanie?: number; level?: number; who?: number };
export type Crowd = ReturnType<typeof crowds>;
export function crowds(cast: Cast) {
  const waiting = new Map<T.Object3D, Map<T.BufferGeometry, One[]>>();
  const colour = (hex: number) => new T.Color().setHex(hex);
  function put(parent: T.Object3D, g: T.BufferGeometry, one: One) {
    if (!waiting.has(parent)) waiting.set(parent, new Map());
    const shapes = waiting.get(parent)!;
    if (!shapes.has(g)) shapes.set(g, []);
    shapes.get(g)!.push(one);
  }
  // `close` is the distance from the footpath at which detail drops away.
  function people(seed: number, close = 11) {
    const rng = randoms(seed);
    let last = -1;
    return (parent: T.Object3D, x: number, y: number, z: number, turn: number, pose: Clip = "stand", o: Options = {}) => {
      let who = o.who ?? Math.floor(rng() * player);
      if (who === last && o.who === undefined) who = (who + 1) % player;
      last = who;
      const body = cast.others[who],
        size = 0.97 + rng() * 0.06;
      const matrix = new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), turn),
        new T.Vector3(size, size, size),
      );
      parent.updateWorldMatrix(true, false);
      const spot = new T.Vector3(x, y, z).applyMatrix4(parent.matrixWorld),
        away = Math.hypot(spot.x, Math.max(0, 14 - spot.z));
      const level = o.level ?? (away < close ? 0 : 1);
      const speed = o.speed ?? 1.15 + rng() * 0.4,
        range = pose === "walk" ? (o.range ?? 0) : 0;
      const rate = pose === "walk" ? speed / (1.44 * size) : 0.07 + rng() * 0.06;
      const [n] = clips[pose];
      const lively = pose === "cheer" || pose === "roar" ? 7 : 1;
      const one = {
        matrix,
        // A walker with nowhere to go is caught mid-stride.
        clip: [body.row + starts[pose], n, pose === "walk" && !range ? 0 : rate * lively, rng()],
        route: [range / size, (2 * range) / speed, rng()],
        tint: colour(o.tint ?? coats[Math.floor(rng() * coats.length)]),
      };
      put(parent, body.shapes[level], one);
      if (o.scarf !== undefined) put(parent, cast.extra(who, "scarf"), { ...one, tint: colour(o.scarf) });
      if (o.beanie !== undefined) put(parent, cast.extra(who, "beanie"), { ...one, tint: colour(o.beanie) });
    };
  }
  function bake() {
    for (const [parent, shapes] of waiting)
      for (const [g, list] of shapes) batch(parent, g, cast.wear, list, !parent.userData.flat);
    waiting.clear();
  }
  // Thirty-seven players whose places and clips change on every frame.
  function squad(parent: T.Object3D, tints: number[]) {
    const body = cast.others[player];
    const mesh = batch(
      parent,
      body.shapes[1],
      cast.wear,
      tints.map((c) => ({ matrix: new T.Matrix4(), clip: [body.row, 0, 0, 0], route: [0, 0, 0], tint: colour(c) })),
      false,
    );
    const clip = mesh.geometry.getAttribute("clip") as T.InstancedBufferAttribute;
    clip.setUsage(T.DynamicDrawUsage);
    return {
      set(i: number, matrix: T.Matrix4, name: Clip, cycle: number) {
        mesh.setMatrixAt(i, matrix);
        const [n] = clips[name];
        clip.setXYZW(i, body.row + starts[name] + (((cycle % 1) + 1) % 1) * n, 0, 0, 0);
      },
      done() {
        mesh.instanceMatrix.needsUpdate = true;
        clip.needsUpdate = true;
      },
    };
  }
  return { cast, people, bake, squad };
}
