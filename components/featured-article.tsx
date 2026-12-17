import Image from "next/image";
import { Article } from "@/.content-collections/generated";
import { FaArrowRight, FaStar } from "react-icons/fa6";

import { slugifyTag } from "@/lib/utils";
import { Badge } from "@/components/badge";
import { Credit } from "@/components/credit";
import { Link } from "@/components/link";
import { Metadata } from "@/components/metadata";
import { Ribbon } from "@/components/ribbon";

/** A large, two-column card that puts a single featured article in the spotlight. */
export function FeaturedArticle({ article }: { article: Article }) {
  const {
    slug,
    number,
    title,
    cover,
    credit,
    creditLink,
    creditSource,
    date,
    timeToRead,
    abstract,
    tags,
  } = article;

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg lg:grid lg:grid-cols-2 dark:border-gray-800 dark:bg-gray-800">
      <div className="relative aspect-video overflow-hidden lg:aspect-auto lg:min-h-96">
        <Ribbon>#{number}</Ribbon>
        <Image
          src={cover}
          alt={title}
          fill
          priority
          sizes="(min-width: 1024px) 512px, (min-width: 768px) 768px, 100vw"
          className="object-cover"
        />
        <Credit credit={credit} creditSource={creditSource} creditLink={creditLink} />
      </div>
      <div className="flex flex-col justify-center gap-4 p-6 lg:p-8">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold tracking-wide text-yellow-800 uppercase dark:bg-yellow-900 dark:text-yellow-200">
          <FaStar aria-hidden="true" /> Editor&rsquo;s pick
        </span>
        <h3 className="text-2xl font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white">
          <Link href={slug}>{title}</Link>
        </h3>
        <div className="text-sm">
          <Metadata date={date} timeToRead={timeToRead} type="article" />
        </div>
        <p className="text-gray-600 md:text-lg dark:text-gray-300">{abstract}</p>
        {tags && tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {tags.slice(0, 4).map((tag) => (
              <li key={tag}>
                <Link href={slugifyTag(tag)}>
                  <Badge className="rounded-sm">#{tag}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link
          href={slug}
          title={`Read ${title}`}
          className="mt-2 inline-flex w-fit items-center gap-2 rounded-lg bg-pink-600 px-5 py-3 font-medium text-white transition-colors hover:bg-pink-700 focus:ring-4 focus:ring-pink-300 focus:outline-none dark:focus:ring-pink-900"
        >
          Read the article <FaArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
