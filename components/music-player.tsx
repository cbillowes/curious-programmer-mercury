"use client";

import { KeyboardEvent, useId, useRef, useState } from "react";
import { tracks, type Track } from "@/data/music";
import { useClickOutside } from "@/hooks/use-click-outside";
import { useMusic } from "@/hooks/use-music";
import {
  FaMusic,
  FaPause,
  FaPlay,
  FaVolumeHigh,
  FaVolumeLow,
  FaVolumeXmark,
} from "react-icons/fa6";

import { pauseMusic, playMusic, setMusicVolume, type MusicState } from "@/lib/music";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/spinner";

/** How long each bar's bounce takes, in ms. They differ so that the bars drift in and out of step. */
const BARS = [1100, 1400, 950];

/** Three bars that bounce while music plays, or stand still for those who prefer less motion. */
function Equalizer() {
  return (
    <span aria-hidden="true" className="flex size-4.5 items-end justify-center gap-0.5">
      {BARS.map((duration, index) => (
        <span
          key={duration}
          style={{ animationDuration: `${duration}ms`, animationDelay: `-${index * 400}ms` }}
          className="h-full w-1 origin-bottom animate-equalize rounded-full bg-current motion-reduce:odd:scale-y-60"
        />
      ))}
    </span>
  );
}

function TrackButton({ track, status }: { track: Track; status: MusicState["status"] }) {
  const isOn = status === "playing" || status === "loading";
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={() => (isOn ? pauseMusic() : playMusic(track.id))}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none dark:hover:bg-gray-700",
        isOn && "bg-gray-100 dark:bg-gray-700",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full text-xs",
          isOn
            ? "bg-primary-600 text-white"
            : "bg-primary-100 text-primary-700 dark:bg-gray-700 dark:text-primary-300",
        )}
      >
        {status === "loading" && <Spinner className="size-4 fill-white text-white/30" />}
        {status === "playing" && <FaPause />}
        {!isOn && <FaPlay className="translate-x-px" />}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-gray-900 dark:text-white">
          {track.title}
        </span>
        <span className="block text-xs leading-snug text-gray-600 dark:text-gray-300">
          {track.description}
        </span>
      </span>
    </button>
  );
}

function VolumeControl({ volume }: { volume: number }) {
  // What unmuting goes back to.
  const [audible, setAudible] = useState(volume || 0.6);
  const Icon = volume === 0 ? FaVolumeXmark : volume < 0.5 ? FaVolumeLow : FaVolumeHigh;

  function change(next: number) {
    if (next > 0) setAudible(next);
    setMusicVolume(next);
  }

  return (
    <div className="mt-2 flex items-center gap-2 border-t border-gray-200 px-1 pt-2 dark:border-gray-700">
      <button
        type="button"
        aria-label={volume === 0 ? "Unmute" : "Mute"}
        onClick={() => change(volume === 0 ? audible : 0)}
        className="cursor-pointer rounded-lg p-2.5 text-gray-500 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none dark:text-gray-400 dark:hover:bg-gray-700"
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
      <input
        type="range"
        aria-label="Volume"
        aria-valuetext={`${Math.round(volume * 100)}%`}
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(event) => change(event.target.valueAsNumber)}
        className="h-6 min-w-0 flex-1 cursor-pointer accent-primary-600 dark:accent-primary-400"
      />
    </div>
  );
}

/** Header button that opens a list of lo-fi loops. The music carries on from page to page. */
export function MusicPlayer() {
  const { trackId, status, volume } = useMusic();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const ref = useClickOutside<HTMLDivElement>(() => setIsOpen(false));
  const playing = status === "playing" ? tracks.find(({ id }) => id === trackId) : undefined;

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !isOpen) return;
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <div ref={ref} onKeyDown={closeOnEscape} className="sm:relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={playing ? `Music, playing ${playing.title}` : "Music"}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "cursor-pointer rounded-lg p-2.5 text-lg hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 focus:outline-none dark:hover:bg-gray-700 dark:focus:ring-gray-700",
          playing ? "text-accent dark:text-pink-400" : "text-gray-500 dark:text-gray-400",
        )}
      >
        {playing ? <Equalizer /> : <FaMusic aria-hidden="true" />}
      </button>
      <div
        id={panelId}
        role="group"
        aria-label="Music"
        hidden={!isOpen}
        className="absolute inset-x-3 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-xl border border-gray-200 bg-white p-2 shadow-xl sm:right-0 sm:left-auto sm:w-80 dark:border-gray-700 dark:bg-gray-800"
      >
        <p className="px-2 pt-1 pb-2 text-xs font-semibold tracking-wide text-gray-600 uppercase dark:text-gray-300">
          Music to read to
        </p>
        <ul className="space-y-0.5">
          {tracks.map((track) => (
            <li key={track.id}>
              <TrackButton track={track} status={track.id === trackId ? status : "paused"} />
            </li>
          ))}
        </ul>
        <p role="status" className="px-2 text-sm text-red-700 dark:text-red-300">
          {status === "failed" && "That track couldn’t play. Try again in a moment."}
        </p>
        <VolumeControl volume={volume} />
      </div>
    </div>
  );
}
