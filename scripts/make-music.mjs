import { execFileSync, spawnSync } from "child_process";
import fs from "fs";
import path from "path";

import { getLoopSamples, LOOP_BARS, LOOP_PADDING, SAMPLE_RATE, tracks } from "../data/music.ts";
import { createRandom, createSynth, filter, mix, reverb, toFrequency, wobble } from "./synth.mjs";

/*
 * Plays the scores below on the synthesiser in synth.mjs and writes them to
 * public/music/<id>.mp3 (requires the ffmpeg CLI). Pass ids to only make those.
 *
 * In a score:
 * - `chords` has a chord per bar, as "bass | notes", and starts over when it runs out.
 * - `comp` and `bassline` say when in the bar the chord and bass are played: [beat, length,
 *   volume], in beats counted from 0. A bass note's fourth value moves it, 1.5 being a fifth up.
 * - `melody` has a line per bar, of notes written as beat:note:length.
 * - `drums` has a digit per sixteenth note, for how hard to hit; "." is a rest.
 */

const OUTPUT = "public/music";
const LOUDNESS = -20; // LUFS: quiet enough to read over
const PEAK = -1.5; // dB

const scores = {
  "infinite-loop": {
    seed: 11,
    swing: 0.16,
    chords: [
      "D2 | F3 A3 C4 E4",
      "G2 | F3 A3 B3 E4",
      "C2 | E3 G3 B3 D4",
      "A2 | G3 C#4 F4",
      "F2 | E3 A3 C4 G4",
      "E2 | D3 G3 B3 D4",
      "D2 | F3 A3 C4 E4",
      "G2 | F3 A3 C4 D4",
    ],
    comp: {
      play: "electricPiano",
      gain: 0.17,
      hits: [
        [0, 1.6, 1],
        [1.75, 0.6, 0.55],
        [2.5, 1.3, 0.75],
      ],
    },
    bassline: {
      gain: 0.34,
      hits: [
        [0, 1.4, 1],
        [1.75, 0.6, 0.7],
        [2.5, 1.2, 0.85, 1.5],
      ],
    },
    lead: { play: "electricPiano", gain: 0.2, pan: 0.18 },
    melody: [
      "1:A4:.5 1.5:C5:.5 2:E5:1.5",
      "0.5:D5:.5 1:B4:2",
      "1:G4:.5 1.5:B4:.5 2:D5:1 3:E5:.75",
      "0:C#5:1.5 2.5:A4:1",
      "",
      "2:B4:.5 2.5:D5:.5 3:G5:1",
      "0:E5:1 1.5:C5:.5 2:A4:1.5",
      "",
      "1:A4:.5 1.5:C5:.5 2:E5:1 3:G5:.75",
      "0:E5:.5 0.5:D5:.5 1:B4:2.5",
      "1.5:B4:.5 2:D5:.5 2.5:E5:1.25",
      "0:F5:1 1.5:E5:.5 2:C#5:1.5",
      "0:C5:1.5 2:A4:.5 2.5:G4:1.5",
      "",
      "1:F4:.5 1.5:A4:.5 2:C5:.5 2.5:E5:1.5",
      "0.5:D5:1 2:C5:.5 2.5:A4:1.5",
    ],
    drums: {
      kick: ["9......6..8.....", "9......5..8..4.."],
      snare: ["....8.......8...", "....8.......8..2"],
      hat: ["5.3.6.3.5.3.6.32"],
    },
    levels: { crackle: 1 },
    wobble: 0.0011,
    cutoff: 7500,
  },

  "rubber-duck": {
    seed: 23,
    swing: 0.2,
    chords: ["F2 | A3 C4 E4 G4", "D2 | F3 A3 C4 E4", "Bb2 | D3 F3 A3 C4", "C2 | Bb3 D4 E4 G4"],
    comp: {
      play: "electricPiano",
      gain: 0.11,
      hits: [
        [0.5, 0.4, 0.8],
        [1.5, 0.9, 1],
        [3, 0.5, 0.7],
      ],
    },
    bassline: {
      gain: 0.34,
      hits: [
        [0, 0.8, 1],
        [1.5, 0.4, 0.7],
        [2, 0.8, 0.9, 1.5],
        [3.5, 0.4, 0.6],
      ],
    },
    lead: { play: "kalimba", gain: 0.34, pan: -0.12 },
    melody: [
      "0:C5:.5 0.5:F5:.5 1:A5:.5 2:G5:.5 2.5:F5:.5 3:C5:.5",
      "0:D5:.5 0.5:F5:.5 1.5:E5:.5 2:C5:1",
      "0:D5:.5 0.5:F5:.5 1:Bb5:.5 2:A5:.5 2.5:F5:.5 3:D5:.5",
      "0:E5:.5 1:G5:.5 1.5:E5:.5 2:C5:1",
      "0:C5:.5 0.5:F5:.5 1:A5:.5 2:C6:.5 2.5:A5:.5 3:G5:.5",
      "0:F5:.5 1:E5:.5 1.5:D5:.5 2:A4:1",
      "0.5:Bb4:.5 1:D5:.5 1.5:F5:.5 2:A5:.5 3:G5:.5",
      "0:G5:.5 0.5:E5:.5 1.5:D5:.5 2:C5:1",
      "1:A4:.5 1.5:C5:.5 2.5:F5:1",
      "1:A4:.5 1.5:D5:.5 2.5:E5:1",
      "1:F4:.5 1.5:Bb4:.5 2.5:D5:.5 3:F5:.5",
      "0:E5:.5 1:D5:.5 2:C5:1",
      "0:C5:.5 0.5:F5:.5 1:A5:.5 2:G5:.5 2.5:A5:.5 3:C6:.5",
      "0:A5:.5 0.5:F5:.5 1.5:E5:.5 2:D5:1",
      "0:D5:.5 1:F5:.5 1.5:G5:.5 2:F5:.5 3:D5:.5",
      "0:C5:.5 0.5:D5:.5 1:E5:1 2.5:G4:.5 3:Bb4:.5",
    ],
    drums: {
      kick: ["9.....5.7.......", "9.....5.7.4....."],
      rim: ["....8.......8...", "....8.......8.3."],
      shaker: ["4.2.6.2.4.2.6.2."],
    },
    levels: { crackle: 0.6 },
    wobble: 0.0007,
    cutoff: 8500,
  },

  "rainy-deploy": {
    seed: 37,
    swing: 0,
    chords: [
      "A2 | E3 C4 G4",
      "F2 | E3 A3 C4",
      "C2 | G3 E4 B4",
      "G2 | D3 B3 A4",
      "D2 | F3 C4 E4",
      "F2 | E3 A3 G4",
      "E2 | D3 G3 B3",
      "E2 | D3 G#3 B3",
    ],
    // Broken up a note at a time, low to high
    comp: {
      play: "feltPiano",
      gain: 0.24,
      strum: 0.5,
      hits: [
        [0, 3.4, 1],
        [2, 1.8, 0.55],
      ],
    },
    bassline: { play: "feltPiano", gain: 0.3, hits: [[0, 3.8, 1]] },
    pad: { gain: 0.035 },
    lead: { play: "feltPiano", gain: 0.3, pan: 0.15 },
    melody: [
      "1:E5:1 2:G5:2",
      "0:C5:3",
      "1:B4:1 2:D5:1 3:E5:1",
      "0:D5:3.5",
      "1:A4:1 2:F5:1.5 3.5:E5:.5",
      "0:C5:2 3:A4:1",
      "0:B4:3.5",
      "",
      "1:E5:1 2:A5:1.5 3.5:G5:.5",
      "0:E5:2 2.5:C5:1.5",
      "0.5:G4:.5 1:B4:1 2:E5:2",
      "0:D5:1.5 2:B4:2",
      "1:F5:1 2:E5:1 3:C5:1",
      "0:A4:3",
      "1:G4:1 2:B4:2",
      "0:G#4:3",
    ],
    drums: {},
    levels: { crackle: 0.25, rain: 1 },
    wobble: 0.0006,
    cutoff: 8000,
    room: 1.7,
  },

  "dark-mode": {
    seed: 53,
    swing: 0.12,
    chords: [
      "C2 | Eb3 G3 Bb3 D4",
      "C2 | Eb3 G3 Bb3 D4",
      "Ab2 | C3 Eb3 G3 Bb3",
      "Ab2 | C3 Eb3 G3 Bb3",
      "F2 | Ab3 C4 Eb4 G4",
      "F2 | Ab3 C4 Eb4 G4",
      "Eb2 | G3 Bb3 D4",
      "G2 | F3 Bb3 C4 Eb4",
    ],
    comp: { play: "electricPiano", gain: 0.07, hits: [[1.5, 2, 1]] },
    bassline: {
      gain: 0.36,
      hits: [
        [0, 2.4, 1],
        [2.75, 1, 0.7],
      ],
    },
    pad: { gain: 0.075 },
    lead: { play: "vibraphone", gain: 0.27, pan: -0.15 },
    melody: [
      "1:G4:.5 1.5:Bb4:.5 2:D5:2",
      "",
      "1:Eb5:1 2.5:C5:1.5",
      "1:Bb4:2",
      "1:C5:.5 1.5:Eb5:.5 2:G5:2",
      "2:F5:.5 2.5:Eb5:1.5",
      "0:D5:2 3:Bb4:1",
      "1:C5:2",
      "0.5:D5:.5 1:Eb5:.5 1.5:G5:2",
      "2:F5:.5 2.5:D5:1.5",
      "1:C5:1 2:Bb4:1 3:G4:1",
      "",
      "1:Ab4:.5 1.5:C5:.5 2:Eb5:2",
      "0:G5:1.5 2:F5:.5 2.5:Eb5:1.5",
      "1:Bb4:.5 1.5:D5:2",
      "0:Eb5:1 1.5:C5:.5 2:Bb4:2",
    ],
    drums: {
      kick: ["9.........6.....", "9......4..6....."],
      rim: ["........8.......", "........8....3.."],
      hat: ["..3...4...3...4."],
    },
    levels: { crackle: 0.7 },
    wobble: 0.0013,
    cutoff: 5500,
    room: 1.5,
  },

  "second-coffee": {
    seed: 71,
    swing: 0.04,
    chords: [
      "G2 | F#3 B3 D4 A4",
      "E2 | G3 B3 D4 F#4",
      "A2 | G3 C4 E4 B4",
      "D2 | F#3 C4 E4 B4",
      "B2 | A3 D4 F#4",
      "E2 | G#3 D4 F4",
      "A2 | G3 C4 E4 B4",
      "D2 | F#3 C4 Eb4",
    ],
    comp: {
      play: "nylonGuitar",
      gain: 0.2,
      strum: 0.02,
      hits: [
        [0, 0.7, 1],
        [1, 0.45, 0.65],
        [1.5, 0.9, 0.9],
        [2.5, 0.45, 0.7],
        [3, 0.9, 0.85],
      ],
    },
    bassline: {
      gain: 0.32,
      hits: [
        [0, 1.3, 1],
        [1.5, 0.4, 0.6, 1.5],
        [2, 1.3, 0.9, 1.5],
        [3.5, 0.4, 0.6],
      ],
    },
    lead: { play: "nylonGuitar", gain: 0.36, pan: 0.2 },
    melody: [
      "0.5:D5:.5 1:B4:.5 1.5:A4:1 3:B4:.75",
      "0:G4:1.5 2:F#4:.5 2.5:G4:1.25",
      "0.5:C5:.5 1:E5:.5 1.5:B4:1 3:C5:.75",
      "0:A4:2.5",
      "0.5:F#5:.5 1:D5:.5 1.5:A4:1 3:D5:.75",
      "0:G#4:1.5 2:B4:.5 2.5:D5:1.25",
      "0:C5:1 1.5:B4:.5 2:A4:.5 2.5:G4:1",
      "0:F#4:2.5",
      "",
      "2:G4:.5 2.5:B4:.5 3:D5:.75",
      "0:E5:1.5 2:D5:.5 2.5:C5:1.25",
      "0:B4:.5 0.5:A4:2",
      "1:F#4:.5 1.5:A4:.5 2:D5:.5 2.5:F#5:1.25",
      "0:F5:1 1.5:D5:.5 2:B4:1.5",
      "0:C5:.5 0.5:E5:.5 1:G5:1 2.5:E5:1",
      "0:Eb5:1 1.5:C5:.5 2:A4:1.5",
    ],
    drums: {
      kick: ["7.....4.7.....4."],
      rim: ["6..5..5...6..5..", "..6...5..5..6..."],
      shaker: ["5.3.4.3.5.3.4.3."],
    },
    levels: { crackle: 0.4 },
    wobble: 0.0004,
    cutoff: 9000,
  },
};

const DRUM_MIX = {
  kick: { gain: 0.62, pan: 0 },
  snare: { gain: 0.3, pan: 0.04 },
  rim: { gain: 0.22, pan: -0.2 },
  hat: { gain: 0.3, pan: 0.28 },
  shaker: { gain: 0.3, pan: 0.32 },
};

const createStereo = (size) => [new Float32Array(size), new Float32Array(size)];

function render(track, score) {
  const size = getLoopSamples(track);
  const beatLength = size / (LOOP_BARS * 4);
  const random = createRandom(score.seed);
  const { instruments, drums, noise } = createSynth(SAMPLE_RATE, random);

  const music = createStereo(size);
  const rhythm = createStereo(size);
  const texture = createStereo(size);

  /** Where a beat falls in samples: off-beat sixteenths swing late, and nobody plays dead on time. */
  const at = (bar, beat, looseness = 0.006) => {
    const isOffbeat = Math.round(beat * 4) % 2 === 1;
    const swung = beat + (isOffbeat ? score.swing * 0.5 : 0);
    return (bar * 4 + swung) * beatLength + (random() - 0.5) * 2 * looseness * SAMPLE_RATE;
  };
  const toSeconds = (beats) => (beats * beatLength) / SAMPLE_RATE;
  const touch = () => 0.88 + random() * 0.24;

  for (let bar = 0; bar < LOOP_BARS; bar++) {
    const [root, voicing] = score.chords[bar % score.chords.length].split(" | ");
    const chord = voicing.split(" ").map(toFrequency);
    const { comp, bassline, lead, pad } = score;

    for (const [beat, length, volume] of comp.hits) {
      const start = at(bar, beat);
      chord.forEach((frequency, index) => {
        const delay = (comp.strum ?? 0.012) * index;
        const note = instruments[comp.play](frequency, toSeconds(length - Math.min(delay, 1.5)));
        // Low notes to the left and high ones to the right, like sitting at a keyboard
        const pan = (index / (chord.length - 1) - 0.5) * 0.6;
        mix(music, note, start + delay * beatLength, comp.gain * volume * touch(), pan);
      });
    }

    for (const [beat, length, volume, interval = 1] of bassline.hits) {
      const play = instruments[bassline.play ?? "bass"];
      const note = play(toFrequency(root) * interval, toSeconds(length));
      mix(music, note, at(bar, beat, 0.003), bassline.gain * volume * touch());
    }

    if (pad) {
      chord.forEach((frequency, index) => {
        const note = instruments.pad(frequency, toSeconds(4));
        mix(music, note, at(bar, 0, 0), pad.gain, index % 2 ? 0.6 : -0.6);
      });
    }

    for (const written of score.melody[bar].split(" ").filter(Boolean)) {
      const [beat, name, length] = written.split(":");
      const note = instruments[lead.play](toFrequency(name), toSeconds(Number(length)));
      mix(music, note, at(bar, Number(beat), 0.01), lead.gain * touch(), lead.pan);
    }

    for (const [name, patterns] of Object.entries(score.drums)) {
      const { gain, pan } = DRUM_MIX[name];
      [...patterns[bar % patterns.length]].forEach((hit, step) => {
        if (hit === ".") return;
        const volume = (Number(hit) / 9) ** 1.3 * gain * touch();
        mix(rhythm, drums[name](), at(bar, step / 4, 0.004), volume, pan);
      });
    }
  }

  const { crackle = 0, rain = 0 } = score.levels;
  const seconds = size / SAMPLE_RATE;
  // Vinyl: a soft tick here and there
  for (let i = 0; i < seconds * 9 * crackle; i++) {
    const tick = Float32Array.from({ length: 30 }, (_, n) => noise() * Math.exp(-n / 6));
    mix(texture, tick, random() * size, 0.02 + 0.07 * random() ** 4, noise() * 0.8);
  }
  // Rain: a steady hush, and drops on the window sill
  for (let i = 0; i < seconds * 22 * rain; i++) {
    const pitch = 900 + random() * 1800;
    const drop = Float32Array.from({ length: 900 }, (_, n) => {
      return Math.sin((2 * Math.PI * pitch * n) / SAMPLE_RATE) * Math.exp(-n / 130);
    });
    mix(texture, drop, random() * size, 0.004 + 0.03 * random() ** 3, noise());
  }

  return music.map((channel, side) => {
    const hush = filter(Float32Array.from({ length: size }, noise), SAMPLE_RATE, "low", 2200);
    const hushed = filter(hush, SAMPLE_RATE, "high", 350);
    const level = 0.004 * crackle + 0.05 * rain;
    const wobbled = wobble(channel, SAMPLE_RATE, score.wobble);
    const dry = wobbled.map((x, i) => x + rhythm[side][i]);
    // The bass and kick stay out of the reverb, which would turn them to mud.
    const send = filter(dry, SAMPLE_RATE, "high", 260);
    const room = reverb(send, SAMPLE_RATE, { decay: 0.82, spread: side * 23 });
    const wet = 0.3 * (score.room ?? 1);
    const blend = dry.map((x, i) => {
      // Tape softens the loudest moments instead of clipping them.
      return Math.tanh((x + room[i] * wet) * 1.1) + texture[side][i] + hushed[i] * level;
    });
    const clean = filter(blend, SAMPLE_RATE, "high", 32);
    return filter(clean, SAMPLE_RATE, "low", score.cutoff);
  });
}

/** The loop with its own end before it and its own start after it (see LOOP_PADDING), as raw audio. */
function toPaddedAudio([left, right]) {
  const size = left.length;
  const padding = Math.round(LOOP_PADDING * SAMPLE_RATE);
  const samples = new Float32Array((size + padding * 2) * 2);
  for (let i = 0; i < samples.length / 2; i++) {
    const from = (i - padding + size) % size;
    samples[i * 2] = left[from];
    samples[i * 2 + 1] = right[from];
  }
  return Buffer.from(samples.buffer);
}

const RAW_INPUT = ["-hide_banner", "-f", "f32le", "-ar", SAMPLE_RATE, "-ac", 2, "-i", "pipe:0"];

/** How far to turn a track up or down, in dB, for every track to sound equally loud. */
function getGain(audio) {
  const args = [...RAW_INPUT, "-af", "ebur128=peak=true", "-f", "null", "-"].map(String);
  const { stderr } = spawnSync("ffmpeg", args, { input: audio, maxBuffer: 2 ** 28 });
  const summary = stderr.toString().split("Summary:").pop();
  const loudness = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1]);
  const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1]);
  if (Number.isNaN(loudness + peak)) throw new Error(`Couldn't measure loudness:\n${stderr}`);
  return Math.min(LOUDNESS - loudness, PEAK - peak);
}

const wanted = process.argv.slice(2);
const unknown = wanted.filter((id) => !tracks.some((track) => track.id === id));
if (unknown.length > 0) {
  console.error(`❌ No such track in data/music.ts: ${unknown.join(", ")}`);
  process.exit(1);
}

fs.mkdirSync(OUTPUT, { recursive: true });

for (const track of tracks) {
  if (wanted.length > 0 && !wanted.includes(track.id)) continue;
  const score = scores[track.id];
  if (!score) throw new Error(`No score for ${track.id}`);

  const audio = toPaddedAudio(render(track, score));
  const output = path.join(OUTPUT, `${track.id}.mp3`);
  const args = [
    ...["-y", "-loglevel", "error", ...RAW_INPUT],
    ...["-af", `volume=${getGain(audio).toFixed(2)}dB`],
    ...["-codec:a", "libmp3lame", "-b:a", "96k"],
    ...["-metadata", `title=${track.title}`, "-metadata", "artist=Curious Programmer", output],
  ].map(String);
  execFileSync("ffmpeg", args, { input: audio });
  const kilobytes = Math.round(fs.statSync(output).size / 1024);
  console.log(`✅ Made ${output} (${kilobytes} KB)`);
}
