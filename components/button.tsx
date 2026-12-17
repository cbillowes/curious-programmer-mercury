import { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonClasses = cn(
  "relative flex h-10 items-center justify-center rounded-lg px-5 text-center text-sm font-medium",
  "bg-primary-700 text-white hover:bg-primary-800 dark:bg-primary-600 dark:hover:bg-primary-700",
  "focus:ring-4 focus:ring-primary-300 focus:outline-none dark:focus:ring-primary-800",
);

export function Button({ className, type = "button", ...props }: ComponentProps<"button">) {
  return <button type={type} className={cn(buttonClasses, className)} {...props} />;
}
