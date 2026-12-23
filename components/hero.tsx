import Image from "next/image";

import { Credit } from "@/components/credit";
import { HeroDrift } from "@/components/hero-drift";

/**
 * The page's hero image across the full width, at 2560×1300, the size hero images are
 * made at. It stops growing taller where it would push the title too far down, and
 * from there trims the top and bottom; an image of another size is scaled to fill it.
 * It drifts slowly.
 */
export function Hero({
  image = "default-01.jpg",
  title,
  credit,
  creditSource,
  creditLink,
}: {
  image?: string;
  title?: string;
  credit?: string;
  creditSource?: string;
  creditLink?: string;
}) {
  return (
    <div className="relative aspect-[2560/1300] max-h-[calc(100svh_-_14rem)] w-full overflow-hidden bg-gray-100 dark:bg-gray-900 print:hidden">
      <HeroDrift
        credit={
          <Credit
            credit={credit}
            creditSource={creditSource}
            creditLink={creditLink}
            className="static"
          />
        }
      >
        <Image
          src={image}
          alt={title ?? "Hero image"}
          fill={true}
          sizes="100vw"
          className="object-cover"
          priority={true}
        />
      </HeroDrift>
    </div>
  );
}
