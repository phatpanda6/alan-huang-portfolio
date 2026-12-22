import * as T from "three";

// One painted sky per time of day. It is both the backdrop and the source of
// every reflection, so tram glass and station windows match the weather.
export type Sky = { zenith: number; mid: number; horizon: number; cloud: number; cover: number; sun: number };

export function skies(renderer: T.WebGLRenderer) {
  const filter = new T.PMREMGenerator(renderer);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    zenith: { value: new T.Color() },
    mid: { value: new T.Color() },
    horizon: { value: new T.Color() },
    cloud: { value: new T.Color() },
    glow: { value: new T.Color() },
    cover: { value: 0 },
    sun: { value: new T.Vector3() },
  };
  const material = new T.ShaderMaterial({
    depthTest: false,
    uniforms,
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `
      varying vec2 at;
      uniform vec3 zenith, mid, horizon, cloud, glow, sun;
      uniform float cover;
      float hash(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        vec2 e = vec2(0, 1);
        return mix(
          mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
          mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y), f.z);
      }
      float layers(vec3 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 6; i++) { v += a * noise(p); p = p * 2.07 + 3.1; a *= 0.5; }
        return v;
      }
      void main() {
        float lon = (at.x - 0.5) * 6.2831853, lat = (at.y - 0.5) * 3.14159265;
        vec3 d = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
        float h = max(d.y, 0.0);
        vec3 c = mix(horizon, mid, smoothstep(0.0, 0.26, h));
        c = mix(c, zenith, smoothstep(0.2, 0.85, h));
        float s = max(dot(d, normalize(sun)), 0.0);
        c += glow * (0.35 * pow(s, 9.0) + 0.6 * pow(s, 90.0) + 6.0 * smoothstep(0.9993, 0.9997, s));
        vec3 q = vec3(d.x, 0.0, d.z) / (h + 0.17) * 1.25;
        float n = layers(q + 7.0);
        float body = smoothstep(1.0 - cover, 1.24 - cover, n) * smoothstep(0.015, 0.16, h);
        float shade = layers(q + 7.0 + normalize(sun).xyz * 0.22);
        vec3 lit = cloud * (0.92 + 0.5 * (n - shade)) + glow * 0.22 * pow(s, 3.0);
        c = mix(c, lit, body * 0.88);
        if (d.y < 0.0) c = mix(horizon, horizon * 0.42, smoothstep(0.0, 0.2, -d.y));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  function paint(sky: Sky, sun: T.Vector3) {
    for (const k of ["zenith", "mid", "horizon", "cloud"] as const) uniforms[k].value.setHex(sky[k]);
    uniforms.glow.value.setHex(sky.sun);
    uniforms.cover.value = sky.cover;
    uniforms.sun.value.copy(sun);
    const target = new T.WebGLRenderTarget(2048, 1024, { type: T.HalfFloatType, depthBuffer: false });
    target.texture.mapping = T.EquirectangularReflectionMapping;
    target.texture.wrapS = T.RepeatWrapping;
    renderer.setRenderTarget(target);
    renderer.render(quad, cam);
    renderer.setRenderTarget(null);
    const light = filter.fromEquirectangular(target.texture);
    return {
      background: target.texture,
      environment: light.texture,
      dispose() {
        target.dispose();
        light.dispose();
      },
    };
  }
  function dispose() {
    filter.dispose();
    material.dispose();
    quad.geometry.dispose();
  }
  return { paint, dispose };
}
