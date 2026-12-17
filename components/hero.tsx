import { Credit } from "@/components/credit";
import { ImageContainer } from "@/components/image-container";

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
    <div className="relative print:hidden">
      <ImageContainer
        width={1920}
        height={600}
        sizes="100vw"
        src={image}
        alt={title ?? "Hero image"}
        className="h-[250px] object-cover md:h-[600px]"
        containerClassName="w-full! h-[250px]! md:h-[650px]!"
        priority={true}
        fill={true}
      />
      <Credit credit={credit} creditSource={creditSource} creditLink={creditLink} />
    </div>
  );
}
