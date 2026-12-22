// Synthesised locally. No recording, network requests or microphone access.
export function soundscape() {
  const ctx = new AudioContext();
  const output = ctx.createGain();
  output.gain.value = 0;
  output.connect(ctx.destination);
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const rumble = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  rumble.buffer = buffer;
  rumble.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 260;
  rumble.connect(filter).connect(output);
  rumble.start();
  function moving(on: boolean) {
    output.gain.setTargetAtTime(on ? 0.35 : 0, ctx.currentTime, 0.12);
  }
  // A stadium roar: the same noise through a higher, slowly swelling band.
  const roar = ctx.createBufferSource(),
    band = ctx.createBiquadFilter(),
    swell = ctx.createOscillator(),
    depth = ctx.createGain(),
    stand = ctx.createGain();
  roar.buffer = buffer;
  roar.loop = true;
  roar.playbackRate.value = 0.8;
  band.type = "bandpass";
  band.frequency.value = 720;
  band.Q.value = 0.55;
  swell.frequency.value = 0.13;
  depth.gain.value = 240;
  stand.gain.value = 0;
  swell.connect(depth).connect(band.frequency);
  roar.connect(band).connect(stand).connect(ctx.destination);
  roar.start();
  swell.start();
  function crowd(level: number) {
    stand.gain.setTargetAtTime(level * 0.12, ctx.currentTime, 0.35);
  }
  function ding() {
    const start = ctx.currentTime;
    for (const [pitch, offset] of [
      [790, 0],
      [1185, 0],
      [998, 0.18],
      [1497, 0.18],
    ]) {
      const osc = ctx.createOscillator(),
        vol = ctx.createGain();
      osc.frequency.value = pitch;
      osc.connect(vol).connect(ctx.destination);
      vol.gain.setValueAtTime(0.0001, start + offset);
      vol.gain.exponentialRampToValueAtTime(0.038, start + offset + 0.008);
      vol.gain.exponentialRampToValueAtTime(0.0001, start + offset + 1);
      osc.start(start + offset);
      osc.stop(start + offset + 1.1);
    }
  }
  return { moving, crowd, ding, resume: () => ctx.resume(), dispose: () => ctx.close() };
}
