export type Track = {
  id: string;
  title: string;
  description: string;
  /** Beats per minute. Sets how long the loop is, so run `pnpm music:make` after changing it. */
  bpm: number;
};

export const SAMPLE_RATE = 44100;

/** Every track is this many bars of four beats. */
export const LOOP_BARS = 16;

/**
 * Seconds of the loop repeated at both ends of a file. MP3 adds a sliver of silence to
 * the start and end, so the loop is cut from the middle, where there is none.
 */
export const LOOP_PADDING = 0.25;

/**
 * Lo-fi loops for the music player in the header. The notes are in scripts/make-music.mjs,
 * which writes each one to public/music/<id>.mp3.
 */
export const tracks: Track[] = [
  {
    id: "infinite-loop",
    title: "Infinite Loop",
    description: "Dusty drums and mellow electric piano. No exit condition.",
    bpm: 76,
  },
  {
    id: "rubber-duck",
    title: "Rubber Duck",
    description: "A bouncy kalimba that listens while you think out loud.",
    bpm: 84,
  },
  {
    id: "rainy-deploy",
    title: "Rainy Deploy",
    description: "Soft piano by the window while the pipeline runs. No drums.",
    bpm: 66,
  },
  {
    id: "dark-mode",
    title: "Dark Mode",
    description: "Slow vibes over deep, warm pads. Easy on the eyes.",
    bpm: 70,
  },
  {
    id: "second-coffee",
    title: "Second Coffee",
    description: "Nylon guitar with a light bossa sway, for a sunny morning.",
    bpm: 90,
  },
];

/** Whole samples in one repeat of a track, so the end meets the start exactly. */
export function getLoopSamples({ bpm }: Track) {
  return Math.round((LOOP_BARS * 4 * 60 * SAMPLE_RATE) / bpm);
}
