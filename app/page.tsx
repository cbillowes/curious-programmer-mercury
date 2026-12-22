import { ReactNode } from "react";
import NextLink from "next/link";
import { BiCodeCurly } from "react-icons/bi";
import { FaMagic } from "react-icons/fa";
import { FaArrowRight, FaHeart, FaPeopleGroup } from "react-icons/fa6";
import { TbTools } from "react-icons/tb";

import { getArticles } from "@/lib/articles";
import { cn, getPageMetadata, slugify } from "@/lib/utils";
import { Articles } from "@/components/articles";
import { CuriousField } from "@/components/curious-field";
import { FeaturedArticle } from "@/components/featured-article";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { Page } from "@/components/page";

/** How many featured articles to show in the grid below the lead article. */
const FEATURED_GRID_SIZE = 6;

/** Matches the header, so the page lines up with the menu and theme icons. */
const CONTENT_WIDTH = "mx-auto max-w-sm md:max-w-3xl";

const topics = [
  {
    heading: "Soft skills",
    tags: ["Mindset", "Relationships", "Communication", "Productivity", "Personal brand"],
    icon: <FaPeopleGroup className="size-6 text-yellow-700 dark:text-yellow-300" />,
    iconClassName: "bg-yellow-100 dark:bg-yellow-900",
  },
  {
    heading: "Software engineering",
    tags: ["JavaScript", "Clojure", "ClojureScript", "React"],
    icon: <BiCodeCurly className="size-6 text-green-700 dark:text-green-300" />,
    iconClassName: "bg-green-100 dark:bg-green-900",
  },
  {
    heading: "Engineering toolkit",
    tags: ["VS Code", "MacOS", "Chrome DevTools", "Storybook", "Git"],
    icon: <TbTools className="size-6 text-purple-700 dark:text-purple-300" />,
    iconClassName: "bg-purple-100 dark:bg-purple-900",
  },
];

/** "empathy", with a heart that beats twice once the headline has settled. */
function Empathy() {
  return (
    <span className="relative inline-block">
      <span className="bg-linear-to-r from-green-400 to-blue-600 bg-clip-text text-transparent">
        empathy
      </span>
      <FaHeart
        aria-hidden="true"
        className="absolute -top-0.5 -right-2 size-[0.24em] animate-heartbeat text-pink-600 md:-right-3 dark:text-pink-500"
      />
    </span>
  );
}

/** "precision", measured up by a selection box that draws itself around the word. */
function Precision() {
  return (
    <span className="relative inline-block">
      <span className="bg-linear-to-r from-violet-400 to-pink-600 bg-clip-text text-transparent">
        precision
      </span>
      <span
        aria-hidden="true"
        className="absolute -inset-x-1 top-[0.18em] bottom-0 animate-measure border border-pink-500/70 print:hidden"
      >
        {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-right-1 -bottom-1"].map(
          (corner) => (
            <span
              key={corner}
              className={cn("absolute size-1.5 border border-pink-500 bg-white", corner)}
            />
          ),
        )}
      </span>
    </span>
  );
}

/** The arrow of a section's link, which steps forward when its link is hovered. */
function ActionArrow() {
  return (
    <FaArrowRight
      aria-hidden="true"
      className="transition-transform duration-300 group-hover:translate-x-1"
    />
  );
}

function SectionHeading({
  id,
  title,
  description,
  action,
}: {
  id: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex reveal flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h2
          id={id}
          className="text-3xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-4xl dark:text-white"
        >
          {title}
        </h2>
        <p className="mt-2 text-gray-600 md:text-lg dark:text-gray-300">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Topic({
  heading,
  tags,
  icon,
  iconClassName,
}: {
  heading: string;
  tags: string[];
  icon: ReactNode;
  iconClassName: string;
}) {
  return (
    <div className="group reveal rounded-xl border border-gray-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:hover:translate-y-0 dark:border-gray-800 dark:bg-gray-800">
      <div className="mb-4 flex items-center gap-3">
        <div
          className={cn(
            "flex size-10 items-center justify-center rounded-lg transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-12 motion-reduce:transform-none",
            iconClassName,
          )}
          aria-hidden="true"
        >
          {icon}
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{heading}</h3>
      </div>
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag}>
            <Link
              href={`/tag/${slugify(tag)}`}
              className="inline-block rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700 transition-colors hover:border-accent hover:text-accent dark:border-gray-700 dark:text-gray-300"
            >
              {tag}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function generateMetadata() {
  return getPageMetadata({
    title: "Home",
    description:
      "Explore a spectrum of skills at Curious Programmer—soft to technical. Articles, courses, and notes for continuous learning in software engineering.",
    slug: "/",
    image: "/hero/home.png",
    type: "website",
  });
}

export default function HomePage() {
  const articles = getArticles();
  const latestArticle = articles[0];
  const [leadArticle, ...featuredArticles] = articles.filter((a) => a.featured);

  return (
    <Page>
      <section
        aria-labelledby="intro-heading"
        className="relative isolate z-30 px-4 pt-14 pb-20 md:pt-20 md:pb-28"
      >
        <CuriousField />
        <div className={CONTENT_WIDTH}>
          <Link
            href={latestArticle.slug}
            data-field-avoid
            className="group mb-8 inline-flex max-w-[calc(100vw-2rem)] animate-rise items-center gap-2 rounded-full border border-gray-200 bg-white/70 py-1 pr-3 pl-1 text-xs font-medium text-gray-700 backdrop-blur transition-colors hover:border-accent dark:border-gray-700 dark:bg-gray-800/70 dark:text-gray-300"
          >
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-pink-600 px-2 py-0.5 text-white">
              <FaMagic
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-12"
              />{" "}
              New
            </span>
            <span className="truncate">{latestArticle.title}</span>
          </Link>
          <h1
            id="intro-heading"
            data-field-avoid
            className="w-fit text-[clamp(1.5rem,7.7vw,2rem)] leading-tight font-extrabold tracking-tighter text-gray-900 md:text-6xl md:leading-tight dark:text-white"
          >
            <span className="block animate-rise [animation-delay:80ms]">Leading teams </span>
            <span className="block animate-rise [animation-delay:180ms]">
              with <Empathy /> &amp; crafting{" "}
            </span>
            <span className="block animate-rise [animation-delay:280ms]">
              software with <Precision />.
            </span>
          </h1>
          <div
            data-field-avoid
            className="mt-8 flex w-fit animate-rise items-center gap-4 [animation-delay:420ms]"
          >
            <ImageContainer
              width={56}
              height={56}
              src="/headshot.webp"
              alt=""
              className="rounded-full border-2 border-white shadow transition-transform duration-500 ease-spring hover:scale-110 hover:-rotate-6"
              containerClassName="shrink-0"
              priority={true}
            />
            <p className="max-w-2xl text-gray-600 md:text-lg dark:text-gray-300">
              {/* A plain Next.js link: our Link wraps itself in a <div>, which is invalid in a <p>. */}
              Hi, I&rsquo;m Clarice. I learn things, then I share what I learn about software
              engineering and the people who build it.{" "}
              <NextLink
                href="/about"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                More about me
              </NextLink>
            </p>
          </div>
        </div>
      </section>

      {leadArticle && (
        <section aria-labelledby="featured-heading" className="px-4 pb-16">
          <div className={CONTENT_WIDTH}>
            <SectionHeading
              id="featured-heading"
              title="Featured articles"
              description="Hand-picked reads worth your time."
              action={
                <Link
                  href="/blog"
                  className="group inline-flex items-center gap-2 font-medium whitespace-nowrap text-accent hover:text-accent/75"
                >
                  All articles <ActionArrow />
                </Link>
              }
            />
            <FeaturedArticle article={leadArticle} />
            <Articles
              data={featuredArticles.slice(0, FEATURED_GRID_SIZE)}
              showAuthor={false}
              showTags={true}
              columns={2}
              animated={true}
            />
          </div>
        </section>
      )}

      <section
        aria-labelledby="topics-heading"
        className="-mb-5 border-t border-gray-200 bg-white px-4 py-16 dark:border-gray-800 dark:bg-gray-950"
      >
        <div className={CONTENT_WIDTH}>
          <SectionHeading
            id="topics-heading"
            title="Explore by topic"
            description="I love learning how to improve on things, so I share the gems I uncover along the way. ✨"
            action={
              <Link
                href="/tags"
                className="group inline-flex items-center gap-2 font-medium whitespace-nowrap text-accent hover:text-accent/75"
              >
                All topics <ActionArrow />
              </Link>
            }
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <Topic key={topic.heading} {...topic} />
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}
