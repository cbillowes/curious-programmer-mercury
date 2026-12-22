"use client";

import { Article, Course, Scribble } from "@/.content-collections/generated";
import { FaArrowRight, FaStar } from "react-icons/fa6";

import { getCoursePageBySlug } from "@/lib/courses";
import { cn } from "@/lib/utils";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { Metadata } from "@/components/metadata";
import { Ribbon } from "@/components/ribbon";
import { TagBadges } from "@/components/tags";
import { Thumbnail } from "@/components/thumbnail";
import { Tooltip } from "@/components/tooltip";
import { Type } from "@/components/type";

export function Articles({
  data,
  showType,
  showAuthor = true,
  showTags = false,
  columns = 3,
  animated = false,
  empty,
}: {
  data: Article[] | Scribble[] | Course[];
  showType?: boolean;
  /** Shows the author's photo and name above the date. */
  showAuthor?: boolean;
  /** Shows the article's tags below the summary. */
  showTags?: boolean;
  /** The most cards in a row: 2 keeps the grid at the text width. */
  columns?: 2 | 3;
  /** Cards rise into view on scroll, and lift when hovered. */
  animated?: boolean;
  empty?: React.ReactNode;
}) {
  if (data.length === 0) {
    return empty ?? <p>No content was found.</p>;
  }

  return (
    <div
      className={cn(
        "mx-auto mt-6 grid max-w-sm grid-cols-1 gap-4 md:max-w-3xl md:grid-cols-2",
        columns === 3 && "lg:max-w-5xl xl:grid-cols-3",
      )}
    >
      {data
        .filter((c) => c)
        .map((c) => {
          const {
            slug,
            title,
            date,
            number,
            timeToRead,
            cover,
            abstract,
            type,
            credit,
            creditLink,
            creditSource,
            featured,
          } = c;
          if (!slug) return null;

          let courseTitle = "";
          if (type === "page" && c.parent) {
            courseTitle = getCoursePageBySlug(slug)?.course?.title ?? "";
          }
          return (
            <article
              key={slug}
              className={cn(
                "relative mx-auto w-full rounded-lg border border-gray-200 bg-white shadow-md dark:border-gray-800 dark:bg-gray-800",
                animated &&
                  "group reveal transition duration-300 hover:z-10 hover:-translate-y-1.5 hover:shadow-2xl motion-reduce:hover:translate-y-0",
              )}
            >
              <Ribbon>#{number}</Ribbon>
              {showType && (
                <div className="absolute top-3 left-3 z-10">
                  <Type type={type} showType={false} className="scale-75" />
                </div>
              )}
              {cover && (
                <Thumbnail
                  href={slug}
                  width={320}
                  height={200}
                  sizes="(min-width: 768px) 384px, 100vw"
                  src={cover}
                  alt={title ?? "Hero image"}
                  credit={credit}
                  creditLink={creditLink}
                  creditSource={creditSource}
                  featured={featured}
                  className={cn(
                    "rounded-t-lg",
                    animated &&
                      "transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none",
                  )}
                  containerClassName="overflow-hidden rounded-t-lg"
                />
              )}
              <div className="p-4">
                <h3 className="mt-2 mb-4 text-xl font-bold tracking-tighter text-gray-900 lg:text-2xl dark:text-white">
                  <Link href={slug}>{title}</Link>
                </h3>
                {courseTitle && <h4 className="my-2 font-bold">{courseTitle}</h4>}
                {showAuthor ? (
                  <div className="flex items-center space-x-3">
                    <ImageContainer
                      width={48}
                      height={48}
                      className="rounded-full border-2 border-white"
                      src="/headshot.webp"
                      alt="Clarice Bouwer"
                      priority={true}
                      fill={false}
                    />
                    <div className="font-medium text-black dark:text-white">
                      <div>Clarice Bouwer</div>
                      <div className="text-sm font-normal text-gray-500 dark:text-gray-400">
                        <Metadata date={date} timeToRead={timeToRead} type="article" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mb-3 text-sm">
                    <Metadata date={date} timeToRead={timeToRead} type="article" />
                  </div>
                )}
                <p className="mb-3 text-gray-500 dark:text-gray-400">
                  {abstract.length > 160 ? abstract.slice(0, 157) + "..." : abstract}
                </p>
                {showTags && <TagBadges tags={c.tags} className="mb-4" />}
                <div className="flex items-center justify-start gap-2">
                  <Link
                    role="button"
                    title={title}
                    href={slug}
                    className="inline-flex items-center gap-2 font-medium text-accent hover:text-accent/75 hover:no-underline"
                  >
                    Read more
                    <FaArrowRight
                      className={cn(
                        animated && "transition-transform duration-300 group-hover:translate-x-1",
                      )}
                    />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
    </div>
  );
}

export function FeaturedBadge({ featured }: { featured?: boolean | null }) {
  if (!featured) return null;
  return (
    <Tooltip content="Featured Article">
      <FaStar className="text-yellow-400" />
    </Tooltip>
  );
}
