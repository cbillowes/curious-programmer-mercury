import Image from "next/image";

import { cn } from "@/lib/utils";

export function ImageContainer({
  width,
  height,
  src,
  alt,
  className,
  containerClassName,
  priority = false,
  fill = true,
  sizes,
}: {
  width: number;
  height: number;
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  fill?: boolean;
  /** Defaults to the container width, capped at the viewport width. */
  sizes?: string;
}) {
  return (
    <div
      className={cn("relative max-w-full", containerClassName)}
      style={{
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
      <Image
        width={!fill ? width : undefined}
        height={!fill ? height : undefined}
        src={src}
        alt={alt}
        className={cn(fill ? "object-cover" : "object-contain", className)}
        priority={priority}
        fill={fill}
        sizes={fill ? (sizes ?? `(max-width: ${width}px) 100vw, ${width}px`) : sizes}
      />
    </div>
  );
}
