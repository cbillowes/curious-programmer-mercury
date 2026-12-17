import { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const colors = {
  info: cn(
    "bg-blue-100 text-blue-800 hover:bg-cyan-200 group-hover:bg-blue-200",
    "dark:bg-blue-200 dark:text-blue-800 dark:hover:bg-cyan-300 dark:group-hover:bg-blue-300",
  ),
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
