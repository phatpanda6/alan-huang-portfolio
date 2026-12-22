import * as T from "three";

// Unit-sized parts share geometry. Static scenery is batched once per stop.
export type Kind = "box" | "column" | "ball" | "rock" | "cone" | "cap" | "ring" | "arch" | "wedge";
export const pi = Math.PI;
export function randoms(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function model() {
  const geometries = {
    box: new T.BoxGeometry(),
    column: new T.CylinderGeometry(0.5, 0.5, 1, 14),
    ball: new T.SphereGeometry(0.5, 18, 12),
    rock: new T.DodecahedronGeometry(0.53, 0),
    cone: new T.CylinderGeometry(0.04, 0.5, 1, 12),
    cap: new T.SphereGeometry(0.5, 32, 16, 0, 2 * pi, 0, pi / 2),
    ring: new T.TorusGeometry(0.47, 0.03, 6, 24),
    arch: new T.TorusGeometry(0.47, 0.03, 6, 30, pi),
    wedge: new T.CylinderGeometry(0.5, 0.5, 1, 3),
  };
  const solid = new T.MeshStandardMaterial({ roughness: 0.86, flatShading: true });
  const light = new T.MeshBasicMaterial();
  const buffers = new Map<T.Group, Map<T.BufferGeometry, Map<boolean, Array<[T.Matrix4, number]>>>>();
  const textures = new Set<T.Texture>();
  const labels = new Set<T.MeshBasicMaterial>();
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
    part(p, "column", c, mid.x, mid.y, mid.z, width, dir.length(), width, e.x, e.y, e.z, lit);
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
    textures.add(map);
    const mat = new T.MeshBasicMaterial({ map });
    labels.add(mat);
    const mesh = new T.Mesh(board, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, 1);
    p.add(mesh);
    return mesh;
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
          const mesh = new T.InstancedMesh(geo, lit ? light : solid, list.length);
          mesh.castShadow = !lit;
          mesh.receiveShadow = !lit;
          list.forEach(([matrix, c], i) => {
            mesh.setMatrixAt(i, matrix);
            mesh.setColorAt(i, color.setHex(c));
          });
          p.add(mesh);
        }
    buffers.clear();
  }
  function clear(root: T.Object3D) {
    root.traverse((obj) => {
      if (obj instanceof T.Mesh && obj.userData.custom) {
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      }
      if (obj instanceof T.InstancedMesh) obj.dispose();
    });
    root.clear();
    textures.forEach((t) => t.dispose());
    textures.clear();
    labels.forEach((m) => m.dispose());
    labels.clear();
    buffers.clear();
  }
  function dispose() {
    solid.dispose();
    light.dispose();
    board.dispose();
    Object.values(geometries).forEach((g) => g.dispose());
  }
  return { surface, box, part, group, line, label, bake, clear, dispose };
}
export type Kit = ReturnType<typeof model>;
