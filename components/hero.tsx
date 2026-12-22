import Image from "next/image";

import { Credit } from "@/components/credit";

/**
 * The page's hero image, shown whole in a 16:9 frame (the size hero images are made at).
 * The frame fills the width until it would push the title too far down; from there it
 * keeps its height, and a blurred copy of the image fills the space either side of it.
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
    <div className="relative overflow-hidden bg-gray-100 dark:bg-gray-900 print:hidden">
      <Image
        src={image}
        alt=""
        aria-hidden={true}
        fill={true}
        sizes="64px"
        className="scale-110 object-cover opacity-60 blur-2xl"
      />
      <div className="relative mx-auto aspect-video w-full max-w-[min(1920px,calc((100svh_-_14rem)*16/9))]">
        <Image
          src={image}
          alt={title ?? "Hero image"}
          fill={true}
          sizes="(max-width: 1920px) 100vw, 1920px"
          className="object-contain"
          priority={true}
        />
      </div>
      <Credit credit={credit} creditSource={creditSource} creditLink={creditLink} />
    </div>
  );
}
