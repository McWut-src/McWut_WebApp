import type { WeaponId } from "./data";
import { WEAPON_FEEL } from "./operations";

// Original game-synth audio: a transient, pitched body, mechanical tick and
// environment tail are rendered into a reusable mono sample on first use.
const samples = new WeakMap<AudioContext, Map<string, AudioBuffer>>();
const outputs = new WeakMap<AudioContext, DynamicsCompressorNode>();
function bus(ac: AudioContext) {
  let b = outputs.get(ac);
  if (!b) {
    b = ac.createDynamicsCompressor();
    b.threshold.value = -14;
    b.knee.value = 12;
    b.ratio.value = 5;
    b.release.value = 0.14;
    b.connect(ac.destination);
    outputs.set(ac, b);
  }
  return b;
}
function sample(ac: AudioContext, id: WeaponId) {
  let bank = samples.get(ac);
  if (!bank) {
    bank = new Map();
    samples.set(ac, bank);
  }
  let buf = bank.get(id);
  if (buf) return buf;
  const def = WEAPON_FEEL[id],
    sr = ac.sampleRate,
    sec = def.tail + 0.24;
  buf = ac.createBuffer(1, Math.ceil(sr * sec), sr);
  const out = buf.getChannelData(0),
    tau = Math.PI * 2;
  let lp = 0,
    last = 0,
    phase = 0,
    lo = 0;
  for (let n = 0; n < out.length; n++) {
    const t = n / sr,
      noise = Math.random() * 2 - 1;
    lp += (noise - lp) * Math.min(1, (def.crack / sr) * 2.8);
    lo += (noise - lo) * 0.035;
    const hp = noise - last;
    last = noise;
    phase += (tau * (def.body * Math.exp(-t * 17) + 32)) / sr;
    const crack =
      (hp * 0.53 + lp * 0.75) * Math.exp(-t * (id === "shotgun" ? 62 : 180));
    const body =
      (Math.sin(phase) + 0.18 * Math.sin(phase * 2.02)) *
      Math.exp((-t * 5.7) / def.tail);
    const air = (lo * 0.9 + lp * 0.24) * Math.exp((-t * 3.5) / def.tail);
    const latchT = t - (id === "shotgun" ? 0.15 : 0.035);
    const latch = latchT > 0 ? hp * Math.exp(-latchT * 240) * 0.17 : 0;
    const signature =
      id === "rail"
        ? Math.sin(tau * (1450 * t - 970 * t * t)) * Math.exp(-t * 15) * 0.32
        : id === "rpg"
          ? lo * Math.exp(-t * 8) * 1.6
          : 0;
    let v =
      (crack * 0.9 + body * 0.82 + air + signature + latch) *
      Math.min(1, t / 0.0008);
    const echo = Math.floor(sr * (id === "rail" ? 0.087 : 0.054));
    if (n > echo) v += out[n - echo] * 0.11;
    out[n] = Math.tanh(v * 1.3) * 0.92;
  }
  bank.set(id, buf);
  return buf;
}
export function weaponReport(
  ac: AudioContext,
  id: WeaponId,
  amount: number,
  pan = 0,
  precision = false,
) {
  if (ac.state !== "running" || amount < 0.003) return;
  const src = ac.createBufferSource(),
    g = ac.createGain();
  src.buffer = sample(ac, id);
  src.playbackRate.value =
    (precision ? 1.05 : 1) * (0.965 + Math.random() * 0.07);
  g.gain.value = Math.min(0.38, amount);
  const dest = bus(ac);
  src.connect(g);
  if (typeof ac.createStereoPanner === "function") {
    const p = ac.createStereoPanner();
    p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    g.connect(p).connect(dest);
    src.onended = () => {
      src.disconnect();
      g.disconnect();
      p.disconnect();
    };
  } else {
    g.connect(dest);
    src.onended = () => {
      src.disconnect();
      g.disconnect();
    };
  }
  src.start();
}
export function mechanism(
  ac: AudioContext,
  kind: "release" | "latch" | "perfect" | "shield" | "hit",
) {
  if (ac.state !== "running") return;
  const t = ac.currentTime,
    bursts = kind === "perfect" ? 3 : kind === "shield" ? 4 : 2;
  for (let i = 0; i < bursts; i++) {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      at = t + i * 0.033;
    o.type = kind === "perfect" || kind === "hit" ? "sine" : "triangle";
    const hz =
      kind === "perfect"
        ? 700 + i * 260
        : kind === "shield"
          ? 2100 - i * 370
          : kind === "hit"
            ? 900 + i * 260
            : kind === "latch"
              ? 820 - i * 250
              : 420 + i * 95;
    o.frequency.setValueAtTime(hz, at);
    o.frequency.exponentialRampToValueAtTime(
      Math.max(45, hz * 0.28),
      at + 0.05,
    );
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(kind === "hit" ? 0.035 : 0.047, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.085);
    o.connect(g).connect(bus(ac));
    o.start(at);
    o.stop(at + 0.09);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
}
