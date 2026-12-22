import * as T from "three";
import { model } from "./model";
import { landscape } from "./landmarks";
import { oval } from "./oval";
import { vehicle } from "./carriage";
import { passenger, walkLength } from "./ride";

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
export const duration = (index: number) => (index === 3 ? 21 : 12);
export const boarding = (index: number) => (index === 4 ? 16.5 : 8.5);
function walk(u: number) {
  return (u < 0.1 ? 5 * u * u : u > 0.9 ? 0.9 - 5 * (1 - u) ** 2 : u - 0.05) / 0.9;
}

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
    cam = new T.PerspectiveCamera(54, 1, 0.038, 244);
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
  let game: ReturnType<typeof oval> | undefined;
  let stop = "",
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
  function build(i: number, destination: number, name: string, inside: boolean) {
    const key = [i, destination, inside].join("/");
    if (key === stop) return;
    kit.clear(root);
    stop = key;
    const [mist, sky, power, light, strength] = times[i];
    world.fog = new T.FogExp2(mist, inside ? 0.00175 : i === 4 ? 0.015 : 0.013);
    ambient.color.setHex(sky);
    ambient.groundColor.setHex(i === 4 ? 0xac7b97 : 0xc9abb0);
    ambient.intensity = power;
    sun.color.setHex(light);
    sun.intensity = strength;
    sun.position.set(i === 2 ? 19 : -24, i >= 3 ? 10 : 21, 19);
    accent.intensity = i === 4 ? 104 : 0;
    game = inside ? oval(kit, root) : undefined;
    if (!inside) landscape(kit, root, i);
    if (inside) {
      ambient.intensity = 2.85;
      sun.intensity = 1.6;
    }
    canvas.parentElement!.className =
      "vista " + ["flinders", "southern-cross", "collins", "mcg", "parliament"][i];
    rider = passenger(kit, root);
    doors = vehicle(kit, root, destination === 1, name);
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

  function draw(destination: number, name: string, t: number, look = 0, matchTime = 0) {
    // Negative time is the departure from the previous stop. The cabin and
    // camera keep their relative transforms when the outside world changes.
    const leaving = t < 0,
      i = leaving ? destination - 1 : destination;
    const motion = (a: number, b: number) => ease(progress(a, b, t));
    const stadium = i === 3;
    const run = stadium ? (leaving ? 1 - motion(-15.3, -9) : motion(11.65, 19.44)) : 0;
    const inside = run > 0.66;
    build(i, destination, name, inside);
    game?.(matchTime);
    const narrow = Math.max(0, 1 - ratio);
    const travel = leaving ? Math.max(0, (t + 1.4) / 1.4) ** 2 * 6.59 : -20 * (1 - progress(0, 4.25, t)) ** 2;
    const x = 5.35 + travel;
    const open = leaving ? 1 - motion(-2.04, -1.37) : motion(4.25, 5.42);
    const car = doors(open);
    car.position.set(x, 0, 21);
    const step = leaving ? 1 - progress(-7.04, -2.89, t) : progress(5.48, 10.26, t);
    const pace = Math.min(1, 10 * step, 10 * (1 - step));
    const distance = walk(step);
    const jog = Math.min(1, 10 * run, 10 * (1 - run));
    const z = 22.36 - walkLength * distance - 30.76 * run;
    const turn = leaving ? motion(-8.5, -6.96) : 0;
    const exit = stadium && leaving ? motion(-16.5, -15.25) : 0;
    const aisle = leaving ? motion(-2.03, -0.45) : 1 - motion(1.23, 4.63);
    const rise = leaving ? 1 - motion(-8.5, -7.23) : motion(8.37, 12);
    const sway = Math.min(1, Math.abs(travel) * 0.14) * Math.sin(t * 6) * 0.026;
    const stride = (distance + run * 4) * (leaving ? -1 : 1);
    const actor = rider(stride, Math.max(jog, pace), rise * (1 - jog), t, jog);
    actor.visible = true;
    actor.position.set(x + sway, 0.014, z);
    const yaw = i === 1 ? 0.062 : 0.29;
    actor.rotation.y = leaving
      ? (stadium ? -Math.PI * exit : yaw - (Math.PI + yaw) * turn) + (Math.PI / 2) * aisle
      : yaw * rise * (1 - run) - (Math.PI / 2) * aisle;
    shade.position.set(actor.position.x, 0.013, z);
    interior.position.set(x, 2.05, 22.28);
    interior.intensity = 1.15 * (1 - distance);
    const standing = new T.Vector3(
      x + (i === 0 ? -0.68 : 0.74) + look * (mobile ? 0.95 : 2),
      1.44,
      19.97 + 1.04 * narrow,
    );
    const focus = new T.Vector3(
      i === 0 ? 3.5 : i === 1 ? 4.6 : i === 3 ? 4.2 : -0.55,
      i === 0 ? 6.09 : i === 1 ? 4.83 : 5.25,
      i === 0 ? -3 : 0,
    );
    focus.x += look * (mobile ? 1.25 : 3);
    focus.y += narrow * 1.3;
    const point = new T.Vector3(x, 1.25, z);
    const leading = new T.Vector3(x - 3.95, 1.63 + sway, 22.59);
    const aisleTarget = new T.Vector3(x + 0.4, 1.29, 22.82);
    let shift = rise;
    let fov = (i === 0 ? 69 : 66) + 10 * narrow - (8 - 6 * narrow) * rise;
    function aim(a: T.Vector3, b: T.Vector3, blend: number) {
      const dir = a
        .clone()
        .sub(cam.position)
        .normalize()
        .lerp(b.clone().sub(cam.position).normalize(), blend);
      cam.lookAt(dir.add(cam.position));
    }
    if (stadium && (run > 0 || (leaving && t <= -8.5))) {
      const end = ease(progress(0.79, 1, run));
      const start = ease(progress(0, 0.22, run));
      const orbit = exit * Math.PI;
      const radius = 3.2 + end * 1.69;
      const camera = new T.Vector3(
        x + 0.33 + Math.sin(orbit) * 2.37 - end * 1.12 * (1 - exit),
        1.44 + 0.068 * Math.sin(stride * 2) * jog + end * 2.62 * (1 - exit),
        z + Math.cos(orbit) * radius,
      );
      const standard = new T.Vector3(x + 0.32, 1.44, z - 3.2);
      const view = new T.Vector3(x, 1.26, z);
      if (leaving) {
        cam.position.copy(camera).lerp(standard, 1 - start);
      } else {
        cam.position.copy(standing).lerp(camera, start);
      }
      const gameView = new T.Vector3(1 + look * 12, -12, -79);
      const tilt = leaving ? end * (1 - motion(-16.5, -16)) : end;
      if (leaving) aim(view, gameView, tilt);
      else if (end > 0) aim(view, gameView, end);
      else aim(focus, view, start);
      shift = leaving ? tilt : 1 - start + end;
      fov = 58 + 12 * narrow + start * 10 + end * 6;
      car.visible = leaving && !inside;
    } else if (leaving) {
      const angle = -Math.PI * turn;
      const onBoard = motion(-3.18, -2.13);
      const radius = 5.3 - 2.1 * turn - 2.46 * onBoard;
      cam.position.set(x + 0.32 + Math.sin(angle) * radius, 1.44 + sway, z + Math.cos(angle) * radius);
      cam.position.x += (standing.x - x - 0.32) * (1 - turn);
      cam.position.z += (standing.z - z - 5.3) * (1 - turn);
      // Follow the passenger through the centre of the open doors before
      // sliding down the aisle. Hold the same view as the vehicle accelerates.
      cam.position.x -= onBoard * 1.37;
      cam.position.z += onBoard * 0.86;
      cam.position.lerp(leading, aisle);
      const target = point.clone().lerp(aisleTarget, aisle);
      target.y += 0.21 * onBoard * (1 - aisle);
      aim(target, focus, rise);
      car.visible = stadium || turn > 0.055;
      if (stadium) {
        const along = new T.Vector3(x + 0.32 - onBoard * 1.37, 1.44 + sway, z - 3.2 + 3.32 * onBoard);
        cam.position.copy(along).lerp(leading, aisle);
        aim(target, focus, 0);
        shift = 0;
      }
    } else {
      const follow = motion(0.3, 5.3),
        track = motion(5.9, 10.6);
      const eyeX = x - (1.65 - narrow) * (1 - follow) - 0.36;
      cam.position.set(
        eyeX,
        1.51 + sway * 0.66 - 0.34 * track + 0.015 * pace * Math.sin(t * 12),
        23.99 - 4.02 * track,
      );
      cam.position.lerp(leading, aisle).lerp(standing, rise);
      const target = new T.Vector3(x + 0.06 + narrow * 0.42 * (1 - follow), 1.31, 21.27 - track * 7.7).lerp(
        aisleTarget,
        aisle,
      );
      aim(target, focus, rise);
      car.visible = cam.position.z > 20.73;
    }
    const gateDark = stadium ? 1 - ease(progress(0.615, 0.656, run)) + ease(progress(0.673, 0.754, run)) : 1;
    // Briefly dim behind a passing tunnel wall while changing districts.
    const light = gateDark * (0.34 + 0.66 * ease(progress(0, 0.49, Math.abs(t))));
    canvas.parentElement!.style.filter = light > 0.999 ? "" : "brightness(" + light + ")";
    cam.fov = fov;
    const offset = mobile || ratio < 1.14 ? 0 : Math.min(0.13, 0.165 / ratio);
    const w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1;
    cam.setViewOffset(w, h, -offset * w * shift, 0, w, h);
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
  return { resize, draw, dispose, duration, boarding };
}
