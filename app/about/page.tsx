import NextLink from "next/link";
import { aboutClaims } from "@/data/about";
import { FaGithub, FaLinkedin, FaStackOverflow } from "react-icons/fa6";

import { getArticles } from "@/lib/articles";
import { toContentListItems } from "@/lib/content-list";
import { getPageMetadata } from "@/lib/utils";
import { CuriousField } from "@/components/curious-field";
import { FactOrFib } from "@/components/fact-or-fib";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { Page } from "@/components/page";
import { StoryLength } from "@/components/story-length";
import { Surprise } from "@/components/surprise";
import { Tilt } from "@/components/tilt";

/** Matches the header and the home page. */
const CONTENT_WIDTH = "mx-auto max-w-sm md:max-w-3xl";

const HEADING =
  "text-3xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-4xl dark:text-white";

const INLINE_LINK =
  "font-medium text-accent underline underline-offset-4 hover:no-underline dark:text-pink-400";

const socials = [
  { href: "https://github.com/cbillowes", name: "GitHub", icon: FaGithub },
  { href: "https://www.linkedin.com/in/cbouwer/", name: "LinkedIn", icon: FaLinkedin },
  {
    href: "https://stackoverflow.com/users/849986/clarice-bouwer",
    name: "Stack Overflow",
    icon: FaStackOverflow,
  },
];

const story = [
  {
    label: "5 seconds",
    content: <p>I make software, I live on an island, and I write about what I learn.</p>,
  },
  {
    label: "30 seconds",
    content: (
      <>
        <p>
          I&rsquo;m a software engineer from South Africa, now living in Grand Baie, Mauritius. I
          work remotely at Arity Craft, mostly in Clojure, a language with a lot of brackets that I
          have grown very fond of.
        </p>
        <p>
          I&rsquo;ve been writing here since 2015. Some of it is about code. A lot of it is about
          the people who write it, and the doubts we don&rsquo;t always mention.
        </p>
      </>
    ),
  },
  {
    label: "The long story",
    content: (
      <>
        <p>
          I started in 2002, making websites for local businesses in Springs, South Africa: a
          newspaper, a steel company, a pub. After that came years of .NET, where I was comfortable
          and had no plans to leave.
        </p>
        <p>
          Then I was passed over for a promotion, around the time a friend introduced me to Clojure.
          I jumped, and went from experienced developer to struggling to build a simple web page. It
          was humbling. It also turned out to be{" "}
          <NextLink href="/blog/my-wonderland-from-net-to-clojure" className={INLINE_LINK}>
            the best move I&rsquo;ve made
          </NextLink>
          .
        </p>
        <p>
          A few years later I was asked if I&rsquo;d like to move to Mauritius. My considered
          response was &ldquo;Erm, obvs!&rdquo; I&rsquo;m still here, still learning, and working on{" "}
          <NextLink href="/blog/my-journey-to-self-mastery" className={INLINE_LINK}>
            getting a little better at things
          </NextLink>
          , one small step at a time.
        </p>
      </>
    ),
  },
];

export async function generateMetadata() {
  return getPageMetadata({
    title: "About",
    description:
      "Hi, I'm Clarice Bouwer, a software engineer in Mauritius. Pick how much of my story you have time for, then guess which facts about me are fibs.",
    slug: "/about",
    image: "/hero/hero.webp",
    type: "website",
  });
}

export default function AboutPage() {
  return (
    <Page>
      <section
        aria-labelledby="about-heading"
        className="relative isolate px-4 pt-14 pb-20 md:pt-20 md:pb-24"
      >
        <CuriousField />
        <div className={CONTENT_WIDTH}>
          <div data-field-avoid className="flex w-fit animate-rise items-center gap-5 md:gap-8">
            <Tilt className="shrink-0">
              <ImageContainer
                width={96}
                height={96}
                src="/headshot.webp"
                alt="Clarice Bouwer"
                className="rounded-full border-4 border-white shadow-lg dark:border-gray-700"
                priority={true}
              />
            </Tilt>
            <div>
              <h1
                id="about-heading"
                className="text-4xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-6xl dark:text-white"
              >
                Hi, I&rsquo;m Clarice.
              </h1>
              <p className="mt-1 text-gray-600 md:text-lg dark:text-gray-300">
                Curious by nature, still figuring it out.
              </p>
            </div>
          </div>
          <ul
            data-field-avoid
            className="mt-8 flex w-fit animate-rise gap-6 [animation-delay:120ms]"
            aria-label="Find me online"
          >
            {socials.map(({ href, name, icon: Icon }) => (
              <li key={name}>
                <Link
                  href={href}
                  title={name}
                  hideExternal={true}
                  showTooltip={false}
                  className="text-gray-600 transition-colors hover:text-accent dark:text-gray-300 dark:hover:text-pink-400"
                >
                  <Icon className="size-7" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="My story" className="px-4 pb-20">
        <div className={CONTENT_WIDTH}>
          <StoryLength legend="How much time do you have?" versions={story} />
        </div>
      </section>

      <section aria-labelledby="game-heading" className="px-4 pb-20">
        <div className={CONTENT_WIDTH}>
          <h2 id="game-heading" className={HEADING}>
            Fact or fib?
          </h2>
          <p className="mt-2 mb-8 text-gray-600 md:text-lg dark:text-gray-300">
            Some of these are true. Some are me wishing.
          </p>
          <FactOrFib claims={aboutClaims} />
        </div>
      </section>

      <section
        aria-labelledby="next-heading"
        className="-mb-5 border-t border-gray-200 bg-white px-4 py-16 dark:border-gray-800 dark:bg-gray-950"
      >
        <div className={CONTENT_WIDTH}>
          <h2 id="next-heading" className={HEADING}>
            Now read something
          </h2>
          <p className="mt-2 mb-6 text-gray-600 md:text-lg dark:text-gray-300">
            Let the dice pick a post, or{" "}
            <NextLink href="/blog" className={INLINE_LINK}>
              browse them all
            </NextLink>
            . If you came for the serious version, that&rsquo;s{" "}
            <NextLink href="/resume" className={INLINE_LINK}>
              my resume
            </NextLink>
            .
          </p>
          <div className="flex flex-col items-start gap-4">
            <Surprise items={toContentListItems(getArticles())} />
          </div>
        </div>
      </section>
    </Page>
  );
}
