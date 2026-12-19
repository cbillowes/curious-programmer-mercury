import { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const colors = {
  info: cn(
    // A soft blue at rest, deepening on hover to a blue as strong as the site's pink.
    "bg-blue-100 text-blue-800 transition-colors hover:bg-blue-700 hover:text-white",
    "dark:bg-blue-900/60 dark:text-blue-200 dark:hover:bg-blue-700 dark:hover:text-white",
  ),
  // Quiet grey for a badge that leads nowhere.
  muted: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

type Props = Omit<ComponentProps<"span">, "color"> & {
  /** `null` leaves the colours to `className`. */
  color?: keyof typeof colors | null;
};

export function Badge({ color = "info", className, children, ...props }: Props) {
  return (
    <span
      className={cn(
        "flex h-fit items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold",
        color && colors[color],
        className,
      )}
      {...props}
    >
      <span>{children}</span>
    </span>
  );
}
