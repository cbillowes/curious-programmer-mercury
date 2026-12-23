import { FaPause, FaPlay } from "react-icons/fa6";

import { cn } from "@/lib/utils";

/**
 * Pauses or plays a decorative animation, named by `label`. Hidden from those who
 * prefer reduced motion, as the animation should hold still for them already.
 */
export function PauseButton({
  paused,
  onToggle,
  label,
  className,
}: {
  paused: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "cursor-pointer rounded-full border border-gray-300 bg-white/70 p-2.5 text-xs text-gray-600 backdrop-blur transition-colors hover:border-accent hover:text-accent focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none motion-reduce:hidden dark:border-gray-700 dark:bg-gray-800/70 dark:text-gray-300 print:hidden",
        className,
      )}
    >
      <span className="sr-only">
        {paused ? "Play" : "Pause"} {label}
      </span>
      {paused ? <FaPlay aria-hidden="true" /> : <FaPause aria-hidden="true" />}
    </button>
  );
}
