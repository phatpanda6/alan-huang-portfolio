import * as T from "three";
import { model } from "./model";
import { landscape } from "./landmarks";
import { passenger, vehicle, walkLength } from "./ride";

const ease = (x: number) => x * x * (3 - 2 * x);
const progress = (a: number, b: number, t: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const times = [
  // Haze, skylight, ambient, sun, intensity
  [0xffdfb9, 0xfff6f1, 1.88, 0xffe1ac, 2.65],
  [0xcbdeeb, 0xf6fcff, 2.48, 0xfff5dc, 2.1],
  [0xffede0, 0xfffafa, 1.94, 0xffecba, 2.37],
  [0xff9365, 0xffd6ed, 1.65, 0xff9a59, 3.24],
  [0x474781, 0xa5baff, 1.29, 0xffc273, 1.82],
];
export const seconds = 12;
export function createScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(54, 1, 0.038, 120);
  const kit = model(),
    root = kit.group(world);
  const ambient = new T.HemisphereLight();
  const sun = new T.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 21, bottom: -21, near: 1, far: 91 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.037;
  sun.shadow.bias = -0.00025;
  const interior = new T.PointLight(0xfff3ce, 0, 4);
  const accent = new T.PointLight(0xff9c35, 0, 28);
  accent.position.set(0, 2, 6);
  world.add(sun, ambient, interior, accent);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.5, 30),
    new T.MeshBasicMaterial({ color: 0x16131e, transparent: true, opacity: 0.34, depthWrite: false }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.scale.set(0.81, 0.49, 1);
  world.add(shade);
  let rider: ReturnType<typeof passenger>, doors: ReturnType<typeof vehicle>;
  let stop = -1,
    mobile = false,
    ratio = 1;
  function resize() {
    const w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1;
    mobile = w < 740;
    ratio = w / h;
    cam.aspect = ratio;
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
    renderer.setSize(w, h, false);
  }
  function build(i: number, name: string) {
    if (i === stop) return;
    kit.clear(root);
    stop = i;
    const [mist, sky, power, light, strength] = times[i];
    world.fog = new T.FogExp2(mist, i === 4 ? 0.015 : 0.013);
    ambient.color.setHex(sky);
    ambient.groundColor.setHex(i === 4 ? 0xac7b97 : 0xc9abb0);
    ambient.intensity = power;
    sun.color.setHex(light);
    sun.intensity = strength;
    sun.position.set(i === 2 ? 19 : -24, i >= 3 ? 10 : 21, 19);
    accent.intensity = i === 4 ? 104 : 0;
    landscape(kit, root, i);
    rider = passenger(kit, root);
    doors = vehicle(kit, root, i === 1, name);
    kit.bake();
    // Only the stationary architecture is in the shadow map.
    shade.visible = true;
    resize();
    renderer.shadowMap.needsUpdate = true;
    doors(0).visible = false;
    rider(0, 0, 0, 0).visible = false;
    cam.position.set(6, 1.5, 20);
    cam.lookAt(0, 5, 0);
    renderer.render(world, cam);
  }
  function draw(t: number, look = 0) {
    const motion = (a: number, b: number) => ease(progress(a, b, t));
    const brake = 1 - Math.pow(1 - progress(0, 4.25, t), 2);
    const x = 5.35 + (brake - 1) * 20;
    const open = motion(4.25, 5.45);
    const car = doors(open);
    car.position.set(x, 0, 21);
    const u = progress(5.5, 10.4, t);
    // Smooth acceleration and deceleration, constant pace between them.
    const distance = (u < 0.1 ? 5 * u * u : u > 0.9 ? 0.9 - 5 * (1 - u) ** 2 : u - 0.05) / 0.9;
    const speed = Math.min(1, u * 10, (1 - u) * 10);
    const rise = motion(8.2, 12);
    const sway = (1 - brake) * Math.sin(t * 6) * 0.033;
    const actor = rider(distance, speed, rise, t);
    actor.visible = true;
    actor.position.set(x + sway, 0.014, 22.36 - walkLength * distance);
    actor.rotation.y = 0.36 * rise;
    shade.position.set(actor.position.x, 0.013, actor.position.z);
    interior.position.set(x, 2.22, 22.31);
    interior.intensity = 2.5 * (1 - motion(5.4, 7));
    const follow = motion(0.3, 5.3);
    const track = motion(5.9, 10.6);
    const narrow = Math.max(0, 1 - ratio);
    const eyeZ = 23.99 - 4.02 * track + narrow * 1.2 * rise;
    const eyeX = x - (1.65 - narrow) * (1 - follow) - 0.36 + (1.1 + look * (mobile ? 0.95 : 2)) * rise;
    car.visible = eyeZ > 20.73;
    const eyeY = 1.51 + sway * 0.66 - 0.34 * track + rise * 0.27 + 0.015 * speed * Math.sin(t * 12);
    cam.position.set(eyeX, eyeY, eyeZ);
    // Keep the traveller on screen as the view tilts up and the landmark comes into focus.
    const landing = new T.Vector3(-0.55 + look * (mobile ? 1.25 : 3), 5.25 + narrow * 2, 0);
    const target = new T.Vector3(x + 0.06 + narrow * 0.42 * (1 - follow), 1.31, 21.27 - track * 7.7);
    // Interpolate directions so the far landmark does not snap into view.
    target.sub(cam.position).normalize().lerp(landing.sub(cam.position).normalize(), rise).add(cam.position);
    cam.lookAt(target);
    cam.fov = 66 + 10 * narrow - (8 - 6 * narrow) * rise;
    // Leave room for the ticket on wide screens. Keep the focal point
    // centred where the ticket sits below the scene.
    const offset = mobile || ratio < 1.14 ? 0 : Math.min(0.13, 0.165 / ratio);
    cam.setViewOffset(
      canvas.clientWidth || 1,
      canvas.clientHeight || 1,
      -offset * canvas.clientWidth * rise,
      0,
      canvas.clientWidth || 1,
      canvas.clientHeight || 1,
    );
    renderer.render(world, cam);
  }
  function dispose() {
    kit.clear(root);
    kit.dispose();
    sun.shadow.dispose();
    shade.material.dispose();
    shade.geometry.dispose();
    renderer.dispose();
  }
  return { resize, build, draw, dispose, duration: seconds };
}
