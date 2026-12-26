"use client";

import { useSyncExternalStore } from "react";

import { getMusicState, initialMusicState, subscribeToMusic } from "@/lib/music";

/** What the music player is doing. Change it with the functions in lib/music.ts. */
export function useMusic() {
  return useSyncExternalStore(subscribeToMusic, getMusicState, () => initialMusicState);
}
