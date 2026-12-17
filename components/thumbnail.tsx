import { FeaturedBadge } from "@/components/articles";
import { Credit } from "@/components/credit";
import { ImageContainer } from "@/components/image-container";

export function Thumbnail({
  src,
  alt,
  width,
  height,
  className,
  credit,
  creditSource,
  creditLink,
  featured,
  sizes,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  credit?: string;
  creditSource?: string;
  creditLink?: string;
  featured?: boolean;
  sizes?: string;
}) {
  return (
    <div className="relative">
      {featured && (
        <div className="absolute top-2 left-2 z-10 rounded-md bg-white px-2 py-1 shadow-md">
          <FeaturedBadge featured={featured} />
        </div>
      )}
      <ImageContainer
        width={width ?? 200}
        height={height ?? 150}
        className={className}
        containerClassName="w-full!"
        src={src}
        alt={alt}
        sizes={sizes}
      />
      <Credit credit={credit} creditSource={creditSource} creditLink={creditLink} />
    </div>
  );
}
