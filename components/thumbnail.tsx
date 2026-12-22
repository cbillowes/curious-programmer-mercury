import NextLink from "next/link";

import { cn } from "@/lib/utils";
import { FeaturedBadge } from "@/components/articles";
import { Credit } from "@/components/credit";
import { ImageContainer } from "@/components/image-container";

export function Thumbnail({
  src,
  alt,
  width,
  height,
  className,
  containerClassName,
  credit,
  creditSource,
  creditLink,
  featured,
  sizes,
  href,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  containerClassName?: string;
  credit?: string;
  creditSource?: string;
  creditLink?: string;
  featured?: boolean;
  sizes?: string;
  /** Links the image. The credit stays outside the link so links are never nested. */
  href?: string;
}) {
  const image = (
    <ImageContainer
      width={width ?? 200}
      height={height ?? 150}
      className={className}
      containerClassName={cn("w-full!", containerClassName)}
      src={src}
      alt={alt}
      sizes={sizes}
    />
  );

  return (
    <div className="relative">
      {featured && (
        <div className="absolute top-2 left-2 z-10 rounded-md bg-white px-2 py-1 shadow-md">
          <FeaturedBadge featured={featured} />
        </div>
      )}
      {href ? (
        <NextLink href={href} tabIndex={-1} aria-hidden="true">
          {image}
        </NextLink>
      ) : (
        image
      )}
      <Credit credit={credit} creditSource={creditSource} creditLink={creditLink} />
    </div>
  );
}
