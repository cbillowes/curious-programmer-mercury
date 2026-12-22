import { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * A table in a rounded frame that scrolls sideways when it is wider than the
 * page. Cell styles live in `app/globals.css` under `#article`.
 */
export function Table({ className, children, ...props }: ComponentProps<"table">) {
  return (
    <div className="mb-8 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className={cn("w-full border-collapse", className)} {...props}>
        {children}
      </table>
    </div>
  );
}
