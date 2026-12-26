import { getLoopSamples, LOOP_PADDING, SAMPLE_RATE, tracks, type Track } from "@/data/music";

import { trackEvent } from "@/lib/analytics";

/*
 * Plays the loops in data/music.ts. This lives outside React because the header is mounted
 * again on every page, and the music should carry on. Components use hooks/use-music.ts.
 *
 * It uses the Web Audio API, as `<audio loop>` leaves a small gap at every repeat.
 */

export type MusicState = {
  /** The track last chosen. */
  trackId: string | null;
  status: "paused" | "loading" | "playing" | "failed";
  /** From 0 to 1. */
  volume: number;
};

const VOLUME_KEY = "music-volume";
const DEFAULT_VOLUME = 0.6;
const FADE_SECONDS = 0.6;

/** The state before anything is played, and while rendering on the server. */
export const initialMusicState: MusicState = {
  trackId: null,
  status: "paused",
  volume: DEFAULT_VOLUME,
};

let state = initialMusicState;
const listeners = new Set<() => void>();

let context: AudioContext | null = null;
let master: GainNode | null = null;
/** The track that can be heard, or that was heard before pausing. */
let current: { track: Track; source: AudioBufferSourceNode; fade: GainNode } | null = null;
let suspendTimer: ReturnType<typeof setTimeout> | undefined;

function update(changes: Partial<MusicState>) {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
}

function readStoredVolume() {
  const stored = localStorage.getItem(VOLUME_KEY);
  const volume = stored === null ? NaN : Number(stored);
  return volume >= 0 && volume <= 1 ? volume : DEFAULT_VOLUME;
}

if (typeof window !== "undefined") {
  state = { ...initialMusicState, volume: readStoredVolume() };
}

export const getMusicState = () => state;

export function subscribeToMusic(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Volume is heard on a curve, so squaring it makes the slider feel even. */
const toGain = (volume: number) => volume ** 2;

function getAudio() {
  if (!context || !master) {
    const audio = new AudioContext();
    context = audio;
    master = audio.createGain();
    master.gain.value = toGain(state.volume);
    master.connect(audio.destination);
    // The device can silence the page by itself, for example during a phone call.
    audio.addEventListener("statechange", () => {
      if (audio.state !== "running" && state.status === "playing") update({ status: "paused" });
    });
  }
  return { context, master };
}

function fadeTo(fade: GainNode, value: number) {
  const { currentTime } = fade.context;
  fade.gain.cancelScheduledValues(currentTime);
  fade.gain.setValueAtTime(fade.gain.value, currentTime);
  fade.gain.linearRampToValueAtTime(value, currentTime + FADE_SECONDS);
}

function fadeOutCurrent() {
  if (!current) return;
  fadeTo(current.fade, 0);
  current.source.stop(current.fade.context.currentTime + FADE_SECONDS);
  current = null;
}

async function start(track: Track) {
  const { context, master } = getAudio();
  clearTimeout(suspendTimer);
  // Browsers only allow sound right after a press, so this can't wait for the download.
  const resumed = context.resume();

  if (current?.track.id === track.id) {
    fadeTo(current.fade, 1);
    await resumed;
    return;
  }

  const response = await fetch(`/music/${track.id}.mp3`);
  if (!response.ok) throw new Error(`Couldn't load ${track.id} (${response.status})`);
  const buffer = await context.decodeAudioData(await response.arrayBuffer());
  await resumed;
  // Paused, or another track was chosen, during the download.
  if (state.trackId !== track.id || state.status !== "loading") return;

  fadeOutCurrent();
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = LOOP_PADDING;
  source.loopEnd = LOOP_PADDING + getLoopSamples(track) / SAMPLE_RATE;
  const fade = context.createGain();
  fade.gain.value = 0;
  source.connect(fade).connect(master);
  source.start(0, LOOP_PADDING);
  current = { track, source, fade };
  fadeTo(fade, 1);
  trackEvent("play_music", { track: track.id });
}

/** Plays a track, from where it was paused if it was the last one heard. Call it from a press. */
export async function playMusic(trackId: string) {
  const track = tracks.find(({ id }) => id === trackId);
  if (!track) return;
  update({ trackId, status: "loading" });
  const isWanted = () => state.trackId === trackId && state.status === "loading";
  try {
    await start(track);
    if (isWanted()) update({ status: "playing" });
  } catch (error) {
    console.error(error);
    if (!isWanted()) return;
    pauseMusic();
    update({ status: "failed" });
  }
}

export function pauseMusic() {
  update({ status: "paused" });
  if (!current) return;
  fadeTo(current.fade, 0);
  // Suspending holds the track's place, and stops using the processor.
  clearTimeout(suspendTimer);
  suspendTimer = setTimeout(() => context?.suspend(), FADE_SECONDS * 1000);
}

export function setMusicVolume(volume: number) {
  localStorage.setItem(VOLUME_KEY, String(volume));
  if (context && master) {
    master.gain.setTargetAtTime(toGain(volume), context.currentTime, 0.03);
  }
  update({ volume });
}
