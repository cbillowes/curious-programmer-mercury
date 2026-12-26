/*
 * A tiny software synthesiser for scripts/make-music.mjs: instruments that return a note
 * as samples, and effects for whole tracks. A track is treated as a circle: notes that
 * ring past its end carry on at its start, and so do the effects.
 */

const TAU = Math.PI * 2;

/** Random numbers that are the same on every run, so a track only changes when its notes do. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** The frequency of a note such as "A4", "F#3" or "Bb2". */
export function toFrequency(note) {
  const [, letter, accidental, octave] = /^([A-G])([#b]?)(\d)$/.exec(note) ?? [];
  if (!letter) throw new Error(`Unknown note: ${note}`);
  const shift = { "#": 1, b: -1 }[accidental] ?? 0;
  const midi = 12 * (Number(octave) + 1) + SEMITONES[letter] + shift;
  return 440 * 2 ** ((midi - 69) / 12);
}

export function createSynth(sampleRate, random) {
  const noise = () => random() * 2 - 1;

  /** Samples from `sample(time)`, faded in over `attack` and out over `release` after `length`. */
  function voice({ length, attack = 0.004, release = 0.15 }, sample) {
    const out = new Float32Array(Math.ceil((length + release) * sampleRate));
    for (let i = 0; i < out.length; i++) {
      const t = i / sampleRate;
      const fadeIn = Math.min(1, t / attack);
      const fadeOut = t > length ? 0.5 + 0.5 * Math.cos((Math.PI * (t - length)) / release) : 1;
      out[i] = sample(t) * fadeIn * fadeOut;
    }
    return out;
  }

  /** One-pole low-pass (or high-pass) filter for a single note. */
  function filterNote(samples, cutoff, type = "low") {
    const k = 1 - Math.exp((-TAU * cutoff) / sampleRate);
    let low = 0;
    return samples.map((x) => {
      low += k * (x - low);
      return type === "low" ? low : x - low;
    });
  }

  const instruments = {
    /** Electric piano: a sine bent by another, with a short metallic ping. */
    electricPiano: (f, length) =>
      voice({ length, release: 0.3 }, (t) => {
        const bend = 1.3 * Math.exp(-t * 3.5) + 0.25;
        const ping = 0.12 * Math.exp(-t * 14) * Math.sin(TAU * f * 7 * t);
        const body = Math.sin(TAU * f * t + bend * Math.sin(TAU * f * t));
        const warmth = 0.35 * Math.sin(TAU * f * 1.003 * t);
        return (body + warmth + ping) * Math.exp(-t * 0.9) * 0.6;
      }),

    /** Felt piano: harmonics that fade faster the higher they are. */
    feltPiano: (f, length) => {
      const harmonics = [1, 0.42, 0.2, 0.1, 0.05, 0.025];
      const hammer = filterNote(
        voice({ length: 0.03, release: 0.03 }, () => noise()),
        700,
      );
      const note = voice({ length, attack: 0.008, release: 0.5 }, (t) => {
        let sum = 0;
        harmonics.forEach((level, index) => {
          const n = index + 1;
          const stretched = f * n * Math.sqrt(1 + 0.0004 * n * n);
          const decay = Math.exp(-t * (0.7 + 0.55 * index) * (f / 330) ** 0.4);
          sum += level * decay * Math.sin(TAU * stretched * t);
        });
        return sum * 0.6;
      });
      hammer.forEach((x, i) => i < note.length && (note[i] += x * 0.25));
      return note;
    },

    /** Kalimba: a round pluck with two quickly fading overtones. */
    kalimba: (f, length) =>
      voice({ length: Math.max(length, 0.9), attack: 0.002, release: 0.4 }, (t) => {
        const body = Math.sin(TAU * f * t) * Math.exp(-t * 4);
        const tine = 0.22 * Math.sin(TAU * f * 2.98 * t) * Math.exp(-t * 11);
        const click = 0.1 * Math.sin(TAU * f * 5.8 * t) * Math.exp(-t * 30);
        return (body + tine + click) * 0.8;
      }),

    /** Vibraphone: long, pure notes that pulse gently. */
    vibraphone: (f, length) =>
      voice({ length: length + 0.8, attack: 0.005, release: 0.8 }, (t) => {
        const pulse = 1 - 0.18 * (0.5 - 0.5 * Math.cos(TAU * 4.2 * t));
        const bar = 0.16 * Math.sin(TAU * f * 4 * t) * Math.exp(-t * 6);
        return (Math.sin(TAU * f * t) * Math.exp(-t * 1.3) + bar) * pulse * 0.7;
      }),

    /** Nylon guitar: a burst of noise going round a string-length delay (Karplus-Strong). */
    nylonGuitar: (f, length) => {
      // Averaging neighbours delays the string by half a sample, so shorten it to stay in tune.
      const period = sampleRate / f - 0.5;
      const size = Math.floor(period);
      const fraction = period - size;
      let pluck = Float32Array.from({ length: size + 2 }, noise);
      pluck = filterNote(filterNote(pluck, 1800), 2600);
      const mean = pluck.reduce((sum, x) => sum + x, 0) / pluck.length;
      const peak = pluck.reduce((max, x) => Math.max(max, Math.abs(x - mean)), 0);
      const total = Math.ceil((length + 0.25) * sampleRate);
      const string = new Float32Array(total);
      const at = (i) => (i < 0 ? 0 : string[i]);
      const damping = 0.001 ** (1 / (f * 2.6));
      for (let i = 0; i < total; i++) {
        if (i < pluck.length) {
          string[i] = (pluck[i] - mean) / peak;
          continue;
        }
        const read = (offset) =>
          at(i - size - offset) * (1 - fraction) + at(i - size - 1 - offset) * fraction;
        string[i] = damping * 0.5 * (read(0) + read(1));
      }
      return voice({ length, attack: 0.002, release: 0.24 }, (t) => {
        return string[Math.min(total - 1, Math.round(t * sampleRate))] * 0.8;
      });
    },

    /** Pad: slightly detuned, softened saw waves that swell in and out. */
    pad: (f, length) => {
      const layers = [0.996, 1, 1.0045].map((detune) => ({ detune, phase: random() }));
      return voice({ length, attack: 0.9, release: 1.4 }, (t) => {
        let sum = 0;
        for (const { detune, phase } of layers) {
          for (let n = 1; n <= 6; n++) {
            const level = Math.exp(-n * 0.55) / n;
            sum += level * Math.sin(TAU * n * (f * detune * t + phase));
          }
        }
        return sum * 0.45;
      });
    },

    /** Bass: a sine with enough overtones to be heard on small speakers. */
    bass: (f, length) =>
      voice({ length, attack: 0.012, release: 0.12 }, (t) => {
        const wave =
          Math.sin(TAU * f * t) +
          0.32 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 2) +
          0.12 * Math.sin(TAU * f * 3 * t) * Math.exp(-t * 4);
        return Math.tanh(wave * 1.2) * Math.exp(-t * 0.7) * 0.7;
      }),
  };

  const drums = {
    kick: () =>
      voice({ length: 0.24, attack: 0.002, release: 0.1 }, (t) => {
        const phase = 48 * t + (75 / 32) * (1 - Math.exp(-t * 32));
        return Math.sin(TAU * phase) * Math.exp(-t * 9);
      }),
    snare: () => {
      const rattle = voice({ length: 0.16, attack: 0.001, release: 0.08 }, (t) => {
        return noise() * Math.exp(-t * 20);
      });
      const soft = filterNote(filterNote(rattle, 4200), 500, "high");
      return soft.map((x, i) => {
        const t = i / sampleRate;
        return x * 1.1 + 0.4 * Math.sin(TAU * 185 * t) * Math.exp(-t * 28);
      });
    },
    rim: () =>
      voice({ length: 0.05, attack: 0.0008, release: 0.03 }, (t) => {
        const wood = Math.sin(TAU * 820 * t) + 0.6 * Math.sin(TAU * 1730 * t);
        return wood * Math.exp(-t * 75) * 0.5;
      }),
    hat: () => {
      const tick = voice({ length: 0.04, attack: 0.001, release: 0.03 }, (t) => {
        return noise() * Math.exp(-t * 70);
      });
      return filterNote(filterNote(tick, 5000, "high"), 9000);
    },
    shaker: () => {
      const sand = voice({ length: 0.06, attack: 0.025, release: 0.05 }, () => noise() * 0.6);
      return filterNote(filterNote(sand, 4000, "high"), 8000);
    },
  };

  return { instruments, drums, noise };
}

/** Adds a note to a stereo track, wrapping round to the start. `pan` goes from -1 to 1. */
export function mix([left, right], samples, start, gain, pan = 0) {
  const angle = ((pan + 1) * Math.PI) / 4;
  const [l, r] = [Math.cos(angle) * gain, Math.sin(angle) * gain];
  const size = left.length;
  const from = ((Math.round(start) % size) + size) % size;
  for (let i = 0; i < samples.length; i++) {
    const at = (from + i) % size;
    left[at] += samples[i] * l;
    right[at] += samples[i] * r;
  }
}

/**
 * Runs an effect over the track twice and keeps the second pass. By then it carries what it
 * remembers of the track's end into the start, as it would when looping.
 */
function runInCircle(input, step) {
  const output = new Float32Array(input.length);
  for (let i = 0; i < input.length; i++) step(input[i]);
  for (let i = 0; i < input.length; i++) output[i] = step(input[i]);
  return output;
}

/** Two-pole low-pass or high-pass filter. */
export function filter(input, sampleRate, type, cutoff) {
  const w = (TAU * cutoff) / sampleRate;
  const alpha = Math.sin(w) / Math.SQRT2;
  const cos = Math.cos(w);
  const a0 = 1 + alpha;
  const edge = type === "low" ? 1 - cos : 1 + cos;
  const b0 = edge / 2 / a0;
  const b1 = (type === "low" ? edge : -edge) / a0;
  const a1 = (-2 * cos) / a0;
  const a2 = (1 - alpha) / a0;
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return runInCircle(input, (x) => {
    const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    return y;
  });
}

/** Room reverb: parallel echoes, smeared by all-pass filters. `spread` widens the stereo. */
export function reverb(input, sampleRate, { decay = 0.8, damping = 0.45, spread = 0 } = {}) {
  const scale = sampleRate / 44100;
  const line = (size) => ({ buffer: new Float32Array(Math.round(size * scale)), at: 0, low: 0 });
  const combs = [1116, 1188, 1277, 1356, 1422, 1491].map((size) => line(size + spread));
  const smears = [556, 441, 341, 225].map((size) => line(size + spread));
  return runInCircle(input, (x) => {
    let sum = 0;
    for (const comb of combs) {
      const echo = comb.buffer[comb.at];
      comb.low = echo * (1 - damping) + comb.low * damping;
      comb.buffer[comb.at] = x + comb.low * decay;
      comb.at = (comb.at + 1) % comb.buffer.length;
      sum += echo;
    }
    sum /= combs.length;
    for (const smear of smears) {
      const held = smear.buffer[smear.at];
      smear.buffer[smear.at] = sum + held * 0.5;
      smear.at = (smear.at + 1) % smear.buffer.length;
      sum = held - sum;
    }
    return sum;
  });
}

/** Tape wobble: pitch drifts slowly, by whole cycles per loop so that the ends still meet. */
export function wobble(input, sampleRate, depth) {
  const size = input.length;
  const seconds = size / sampleRate;
  const slow = Math.round(seconds * 0.45);
  const fast = Math.round(seconds * 5.5);
  return input.map((_, i) => {
    const turn = (TAU * i) / size;
    const shift = depth * sampleRate * (Math.sin(turn * slow) + 0.04 * Math.sin(turn * fast));
    const at = (((i + shift) % size) + size) % size;
    const from = Math.floor(at);
    const next = input[(from + 1) % size];
    return input[from % size] + (next - input[from % size]) * (at - from);
  });
}
