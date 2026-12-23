import * as T from "three";
import { model } from "./model";
import { landscape } from "./landmarks";
import { vehicle } from "./carriage";
import { passenger } from "./ride";
import { plans } from "./plans";
import { skies } from "./sky";
import type { Cast } from "./people";

export { loadCast } from "./people";

const { PI, min, max, abs, sin, cos, atan2, hypot } = Math;
const clamp = (x: number) => max(0, min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const between = (a: number, b: number, t: number) => clamp((t - a) / (b - a));
const blend = (a: number, b: number, t: number) => ease(between(a, b, t));
const at = (x: number, y: number, z: number) => new T.Vector3(x, y, z);

// The tram brakes from cruising speed into every stop and leaves at the same
// speed, so the cut between districts, inside the underpass, has no jolt.
const slowing = 6.4,
  gathering = 4.1,
  approach = 57.6,
  runOut = (approach * gathering) / slowing;
const inTram = { eye: at(-2.7, 1.66, 22.66), look: at(2.4, 1.34, 22.6) };
const seated = 1.15; // where he stands on board, past the doors

// Distance covered at a steady speed, easing in and out of the walk.
function travel(length: number, speed: number, start: number) {
  const ramp = min(0.55, length / speed / 2.2),
    time = length / speed + ramp;
  return {
    start,
    end: start + time,
    at(t: number) {
      const u = max(0, min(time, t - start));
      if (u < ramp) return (speed * u * u) / (2 * ramp);
      if (u > time - ramp) return length - (speed * (time - u) ** 2) / (2 * ramp);
      return speed * (u - ramp / 2);
    },
    pace: (t: number) => min(between(start, start + ramp * 0.7, t), 1 - between(start + time - ramp, start + time, t)),
  };
}
function rail(points: T.Vector3[]) {
  const curve = new T.CatmullRomCurve3(points, false, "centripetal");
  curve.arcLengthDivisions = 400;
  return { curve, length: curve.getLength() };
}

const legs = plans.map((plan) => {
  const [ex, ey, ez] = plan.view.eye,
    eye = at(ex, ey, ez);
  const out = plan.walk.map(([x, z]) => at(x, 0, z)),
    last = out[out.length - 1];
  const away = rail([at(seated, 0, 22.62), at(0.3, 0, 21.9), at(0, 0, 20.6), at(0, 0, 18.4), ...out]);
  const back = rail([
    ...out.slice().reverse(),
    at(0, 0, 18.4),
    at(0, 0, 20.7),
    at(0.12, 0, 21.75),
    at(0.52, 0, 22.4),
    at(seated, 0, 22.62),
  ]);
  const middle = out.slice(0, -1).filter((p) => p.z > ez + 2.5);
  const level = (p: T.Vector3) => at(p.x - 0.1, 1.58, p.z);
  const camAway = rail([
    inTram.eye,
    at(-1.3, 1.62, 22.5),
    at(-0.32, 1.58, 21.7),
    at(-0.1, 1.55, 20.4),
    ...(ez < 17 ? [at(-0.1, 1.55, 18.2)] : []),
    ...middle.map(level),
    eye,
  ]);
  const camBack = rail([
    eye,
    ...middle.slice().reverse().map(level),
    at(-0.24, 1.55, 19.4),
    at(-0.2, 1.56, 20.9),
    at(-0.75, 1.62, 22.05),
    at(-1.7, 1.66, 22.56),
    inTram.eye,
  ]);
  const doors = slowing + 0.05;
  const walk = travel(away.length, plan.speed, doors + 0.35);
  const follow = travel(camAway.length, camAway.length / (walk.end - walk.start - 0.35), walk.start + 0.55);
  const end = follow.end + 0.3;
  // Departure is measured backwards from the change of district at zero.
  const shut = -gathering - 1.05;
  // The camera lets him pass, then trails at his own pace, so it can never
  // overtake him. It clears the doorway just before the doors close.
  const wait = (last.distanceTo(at(ex, 0, ez)) + 2.3) / plan.speed + 0.1;
  const follows = travel(camBack.length, plan.speed, 0).end;
  const board = travel(back.length, plan.speed, shut - 0.2 + 3.2 / plan.speed - follows - wait);
  const trail = travel(camBack.length, plan.speed, board.start + wait);
  return { plan, eye, last, away, back, camAway, camBack, doors, walk, follow, end, shut, board, trail, leave: board.start - 0.4 };
});
export const duration = (index: number) => legs[index].end;
export const boarding = (index: number) => -legs[index - 1].leave;
export const cues = {
  chime: legs.map((l) => l.shut), // doors closing as he leaves this stop
  depart: -gathering,
  arrive: slowing,
  doors: legs[0].doors,
};
// Seconds after which the match, if any, should be playing.
export const kickOff = legs[3].walk.start + 1;

const heading = (d: T.Vector3) => Math.atan2(-d.x, -d.z);

export function createScene(canvas: HTMLCanvasElement, cast: Cast) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(60, 1, 0.05, 420);
  const kit = model(cast),
    painter = skies(renderer);
  const fill = new T.HemisphereLight(),
    sun = new T.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.04;
  sun.shadow.bias = -0.0003;
  const cabin = new T.PointLight(0xfff4e2, 0, 7, 1.4);
  world.add(sun, sun.target, fill, cabin);
  const tram = vehicle(kit, world),
    rider = passenger(kit, world);
  kit.bake();
  tram.group.traverse((o) => (o.frustumCulled = false));

  type Place = { group: T.Group; game?: (t: number, run: number) => void; sky: ReturnType<typeof painter.paint> };
  const places = new Map<number, Place>();
  let current = -1,
    mobile = false,
    ratio = 1,
    frames = 0;

  function prepare(i: number) {
    const known = places.get(i);
    if (known) return known;
    const group = kit.group(world);
    const { sky, sun: s } = plans[i];
    const game = landscape(kit, group, i);
    kit.bake();
    group.visible = false;
    const place = { group, game, sky: painter.paint(sky, at(...(s.painted ?? s.from))) };
    places.set(i, place);
    return place;
  }
  function show(i: number) {
    if (i === current) return;
    const place = prepare(i),
      { haze, sun: s, fill: f } = plans[i];
    for (const [n, other] of places) {
      other.group.visible = n === i;
      if (n !== i && n !== i + 1) {
        kit.clear(other.group);
        other.sky.dispose();
        places.delete(n);
      }
    }
    current = i;
    world.background = place.sky.background;
    world.environment = place.sky.environment;
    world.environmentIntensity = i === 4 ? 0.7 : 0.62;
    world.fog = new T.FogExp2(...haze);
    sun.color.setHex(s.colour);
    sun.intensity = s.power;
    const { reach, centre } = plans[i].shade ?? { reach: 29, centre: [0, 0, 0] };
    sun.target.position.set(...centre);
    sun.position.set(...s.from).setLength(reach * 1.7).add(sun.target.position);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: reach * 3.6 });
    sun.shadow.camera.updateProjectionMatrix();
    fill.color.setHex(f.sky);
    fill.groundColor.setHex(f.ground);
    fill.intensity = f.power;
    renderer.shadowMap.needsUpdate = true;
  }
  // Build the next district while the visitor reads, and push it to the GPU,
  // so nothing stalls when the tram reaches it.
  const speck = new T.WebGLRenderTarget(4, 4);
  function ready(i: number) {
    if (i >= plans.length || places.has(i) || current < 0) return;
    const place = prepare(i),
      now = places.get(current)!;
    now.group.visible = false;
    place.group.visible = true;
    renderer.setRenderTarget(speck);
    renderer.render(world, cam);
    renderer.setRenderTarget(null);
    now.group.visible = true;
    place.group.visible = false;
  }
  function resize() {
    const w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1;
    mobile = w < 740;
    ratio = w / h;
    cam.aspect = ratio;
    renderer.setPixelRatio(min(devicePixelRatio, mobile ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
  }
  resize();

  const neutral = new T.Color(0xd8d2c6);
  const target = at(0, 0, 0),
    spot = at(0, 0, 0),
    way = at(0, 0, 0);
  function draw(destination: number, name: string, t: number, look = 0, matchTime = 0, life = t + matchTime) {
    cast.clock.value = life + 60;
    const leaving = t < 0,
      i = leaving ? destination - 1 : destination;
    show(i);
    // React names the destination on departure; keep the district in view.
    const scenery = "vista " + ["flinders", "southern-cross", "collins", "mcg", "parliament"][i];
    if (canvas.parentElement!.className !== scenery) canvas.parentElement!.className = scenery;
    const leg = legs[i],
      { plan } = leg,
      place = places.get(i)!;
    tram.sign(name);
    const x = leaving
      ? runOut * clamp(1 + t / gathering) ** 2
      : -approach * (1 - between(0, slowing, t)) ** 2;
    const moving = leaving ? t > -gathering : t < slowing;
    tram.group.position.set(x, 0, 21);
    tram.open(leaving ? 1 - blend(leg.shut, leg.shut + 0.85, t) : blend(leg.doors, leg.doors + 0.9, t));
    const bump = moving ? min(1, abs(x) * 0.1 + 0.05) : 0;
    const rock = bump * (0.012 * Math.sin(t * 5.1) + 0.006 * Math.sin(t * 11.7));
    tram.group.rotation.x = rock * 0.35;

    // The passenger
    const path = leaving ? leg.back : leg.away,
      move = leaving ? leg.board : leg.walk;
    const distance = min(path.length, move.at(t)),
      u = clamp(distance / path.length);
    path.curve.getPointAt(u, spot);
    path.curve.getTangentAt(u, way);
    let yaw = heading(way);
    const run = blend(2, 3, plan.speed);
    if (leaving) {
      if (yaw > 0.4) yaw -= 2 * PI;
      const facing = heading(at(...plan.view.look).sub(leg.last)) * 0.35;
      yaw = facing + (yaw - facing) * blend(leg.leave, leg.board.start + 0.2, t);
      yaw += (-PI / 2 - yaw) * blend(leg.board.end - 0.35, leg.board.end + 0.25, t);
    } else {
      if (yaw < -PI / 2) yaw += 2 * PI;
      const facing = heading(at(...plan.view.look).sub(leg.last)) * 0.35;
      yaw = -PI / 2 + (yaw + PI / 2) * blend(leg.doors + 0.1, leg.walk.start + 0.25, t);
      yaw += (facing - yaw) * blend(leg.walk.end - 0.4, leg.walk.end + 0.35, t);
    }
    const settled = leaving ? 1 - blend(leg.leave, leg.leave + 0.5, t) : blend(leg.walk.end - 0.4, leg.end - 0.2, t);
    const step = run ? 0.25 + 0.29 * plan.speed : 0.72;
    const holding = leaving ? blend(leg.board.end + 0.1, leg.board.end + 0.75, t) : 1 - blend(leg.doors - 0.4, leg.doors + 0.2, t);
    const actor = rider.move({
      phase: distance / step,
      step,
      pace: move.pace(t),
      run,
      gaze: settled * plan.gaze,
      time: leaving ? t + 40 : t,
      hold: holding,
    });
    actor.position.set(spot.x + x, 0.012 + rock * 0.2, spot.z);
    actor.rotation.y = yaw + rock * 0.8;

    // The camera runs on its own rail through the same doorway.
    const narrow = max(0, 1 - ratio);
    const rails = leaving ? leg.camBack : leg.camAway,
      dolly = leaving ? leg.trail : leg.follow;
    const c = clamp(dolly.at(t) / rails.length);
    rails.curve.getPointAt(c, cam.position);
    cam.position.x += x;
    cam.position.y += rock * 0.5;
    const bobbing = dolly.pace(t) * (0.012 + 0.016 * run);
    cam.position.y += bobbing * Math.sin((distance / step) * PI * 2);
    const viewing = leaving ? 1 - blend(leg.leave - 0.1, leg.board.start + 1.35, t) : blend(leg.follow.end - 1.5, leg.end, t);
    const riding = leaving ? blend(leg.trail.end - 1.4, leg.trail.end + 0.1, t) : 1 - blend(leg.walk.start - 0.5, leg.walk.start + 0.9, t);
    cam.position.x += viewing * look * (mobile ? 0.7 : 1.4);
    cam.position.x += viewing * narrow;
    cam.position.z += viewing * narrow * 0.9;
    // Aim by heading and height, so half turns swing evenly past his side.
    const aim = (p: T.Vector3) => {
      const d = p.clone().sub(cam.position),
        side = atan2(d.x, -d.z);
      return new T.Vector2(side < -PI / 2 ? side + 2 * PI : side, atan2(d.y, hypot(d.x, d.z)));
    };
    target.set(spot.x + x, 1.24, spot.z);
    const lead = at(target.x, 1.3, target.z);
    // Look ahead of him, so the camera pans gently as he runs past it.
    if (leaving) lead.z = max(lead.z, min(21.6, lead.z + 5 * (1 - blend(0.55, 0.9, u))));
    else lead.z -= 2.4 * blend(0.2, 0.6, u);
    const view = at(...plan.view.look);
    view.x += look * (mobile ? 4 : 9);
    view.y += narrow * 1.2;
    const facing = aim(lead)
      .lerp(aim(at(inTram.look.x + x, inTram.look.y, inTram.look.z)), riding)
      .lerp(aim(view), viewing);
    way.set(sin(facing.x) * cos(facing.y), sin(facing.y), -cos(facing.x) * cos(facing.y));
    cam.up.set(rock * 0.25, 1, 0);
    cam.lookAt(way.add(cam.position));
    cam.fov = 63 + (plan.view.fov - 63) * viewing + narrow * 14;

    const inside = leaving ? 1 - blend(0.1, 0.75, u) : blend(0.25, 0.7, u);
    place.game?.(matchTime, inside);
    cabin.position.set(x + 0.6, 2.2, 22.6);
    // Inside the underpass only the cabin lights remain, so the light outside
    // can change from one time of day to the next unseen.
    const under = max(
      blend(-79, -71, cam.position.x) - blend(-39, -31, cam.position.x),
      blend(16, 24, cam.position.x) - blend(58, 66, cam.position.x),
    );
    const { sun: s, fill: f } = plan;
    sun.intensity = s.power * (1 - under);
    fill.color.setHex(f.sky).lerp(neutral, under);
    fill.groundColor.setHex(f.ground).lerp(neutral, under);
    fill.intensity = f.power + (0.7 - f.power) * under;
    world.environmentIntensity = (i === 4 ? 0.7 : 0.62) * (1 - 0.94 * under);
    cabin.intensity = (i === 4 ? 5 : 3.2) + 3 * under;
    if (moving || move.pace(t) > 0 || ++frames % (mobile ? 4 : 2) === 0) renderer.shadowMap.needsUpdate = true;
    // Leave room for the ticket on wide screens.
    const offset = mobile || ratio < 1.14 ? 0 : min(0.13, 0.165 / ratio);
    const w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1;
    cam.setViewOffset(w, h, -offset * w * viewing, 0, w, h);
    renderer.render(world, cam);
  }
  function dispose() {
    for (const place of places.values()) {
      kit.clear(place.group);
      place.sky.dispose();
    }
    places.clear();
    rider.dispose();
    cast.dispose();
    tram.group.traverse(kit.wipe);
    kit.dispose();
    painter.dispose();
    speck.dispose();
    sun.shadow.dispose();
    renderer.dispose();
  }
  const info = () => ({ ...renderer.info.render, ...renderer.info.memory });
  return { resize, draw, ready, dispose, info };
}
