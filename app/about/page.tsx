import { ReactNode } from "react";
import NextLink from "next/link";
import { FaNodeJs } from "react-icons/fa";
import {
  FaArrowRight,
  FaGithub,
  FaLinkedin,
  FaLocationDot,
  FaStackOverflow,
} from "react-icons/fa6";
import { RiNextjsFill } from "react-icons/ri";
import { SiClojure, SiGooglecloud } from "react-icons/si";

import { getArticles } from "@/lib/articles";
import { getCourses } from "@/lib/courses";
import { getScribbles } from "@/lib/scribbles";
import { cn, getPageMetadata } from "@/lib/utils";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { Page } from "@/components/page";

const CAREER_START_YEAR = 2005;
const BLOG_START_YEAR = 2015;

const socials = [
  { href: "https://github.com/cbillowes", name: "GitHub", icon: FaGithub },
  { href: "https://www.linkedin.com/in/cbouwer/", name: "LinkedIn", icon: FaLinkedin },
  {
    href: "https://stackoverflow.com/users/849986/clarice-bouwer",
    name: "Stack Overflow",
    icon: FaStackOverflow,
  },
];

const tools = [
  { href: "https://clojure.org/", name: "Clojure", icon: SiClojure },
  { href: "https://nodejs.org/", name: "Node.js", icon: FaNodeJs },
  { href: "https://nextjs.org/", name: "Next.js", icon: RiNextjsFill },
  { href: "https://cloud.google.com/", name: "Google Cloud", icon: SiGooglecloud },
];

export async function generateMetadata() {
  return getPageMetadata({
    title: "About",
    description:
      "Meet Clarice Bouwer, a polyglot full-stack software engineer who leads teams with empathy, crafts software with precision and writes about it all.",
    slug: "/about",
    image: "/hero/clarice-bouwer.webp",
    type: "website",
  });
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-16">
      <h2
        id={id}
        className="mb-6 text-2xl font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function Stat({ value, label, href }: { value: number; label: string; href?: string }) {
  const content = (
    <>
      <span className="block text-3xl font-extrabold tracking-tighter text-pink-600 md:text-4xl dark:text-pink-500">
        {value}
      </span>
      <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
    </>
  );
  const className =
    "block h-full w-full rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-800";

  return (
    <li>
      {href ? (
        <NextLink
          href={href}
          className={cn(
            className,
            "transition-colors hover:border-pink-600 dark:hover:border-pink-500",
          )}
        >
          {content}
        </NextLink>
      ) : (
        <div className={className}>{content}</div>
      )}
    </li>
  );
}

export default function AboutPage() {
  const year = new Date().getFullYear();

  return (
    <Page>
      <div className="relative z-30 mx-auto max-w-sm px-4 py-12 md:max-w-3xl lg:max-w-5xl">
        <section
          aria-labelledby="about-heading"
          className="grid items-center gap-10 md:grid-cols-[auto_1fr]"
        >
          <div className="mx-auto md:mx-0">
            <div className="rounded-3xl bg-linear-to-br from-pink-500 via-violet-500 to-blue-600 p-1 shadow-xl">
              <ImageContainer
                width={280}
                height={280}
                src="/headshot.webp"
                alt="Portrait of Clarice Bouwer"
                className="rounded-[1.25rem]"
                priority={true}
              />
            </div>
          </div>
          <div>
            <p className="mb-2 font-semibold tracking-wide text-pink-600 uppercase dark:text-pink-500">
              About me
            </p>
            <h1
              id="about-heading"
              className="text-4xl font-extrabold tracking-tighter text-gray-900 md:text-5xl dark:text-white"
            >
              Hi, I&rsquo;m Clarice Bouwer.
            </h1>
            <p className="mt-3 text-lg font-medium text-gray-700 dark:text-gray-200">
              Senior Software Engineer at Arity Craft Limited
            </p>
            <p className="mt-1 flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <FaLocationDot aria-hidden="true" /> Grand Baie, Mauritius &middot; Remote
            </p>
            <ul className="mt-6 flex flex-wrap gap-3" aria-label="Find me online">
              {socials.map(({ href, name, icon: Icon }) => (
                <li key={name}>
                  <Link
                    href={href}
                    title={name}
                    hideExternal={true}
                    showTooltip={false}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-800 transition-colors hover:border-pink-600 hover:text-pink-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-pink-500 dark:hover:text-pink-500"
                  >
                    <Icon className="size-5" aria-hidden="true" /> {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Section id="story-heading" title="My story">
          <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-gray-700 dark:text-gray-300">
            <p>
              I&rsquo;m a polyglot full-stack software engineer specialising in web development,
              with {year - CAREER_START_YEAR} years of experience delivering digital solutions
              across industries such as media, event registration, cloud, virtualisation and
              InsureTech.
            </p>
            <p>
              Most recently I co-led a remote team of 15 at Cloudsure Limited and Simply Financial
              Services, building a next-generation digital life insurance platform on a
              Clojure-based Polylith architecture spanning more than 15 repositories.
            </p>
            <p>
              I believe in leading teams with empathy and crafting software with precision. I care
              about systems thinking, strong development practices, elegant code and creating
              exceptional experiences for users and developers alike.
            </p>
          </div>
        </Section>

        <Section id="blog-heading" title="Why I write">
          <p className="mb-6 max-w-3xl text-lg leading-relaxed text-gray-700 dark:text-gray-300">
            I learn things, then I share knowledge. I&rsquo;ve been writing on Curious Programmer
            since {BLOG_START_YEAR}, covering everything from soft skills and team dynamics to
            Clojure, JavaScript and the tools I use every day. ✨
          </p>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Stat value={year - BLOG_START_YEAR} label="Years of writing" />
            <Stat value={getArticles().length} label="Articles" href="/blog" />
            <Stat value={getScribbles().length} label="Scribbles" href="/scribbles" />
            <Stat value={getCourses().length} label="Courses" href="/courses" />
          </ul>
        </Section>

        <Section id="tools-heading" title="Tech I enjoy">
          <ul className="flex flex-wrap gap-3">
            {tools.map(({ href, name, icon: Icon }) => (
              <li key={name}>
                <Link
                  href={href}
                  title={name}
                  hideExternal={true}
                  showTooltip={false}
                  className="rounded-full border border-gray-200 bg-white px-4 py-2 text-gray-800 transition-colors hover:border-pink-600 hover:text-pink-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-pink-500 dark:hover:text-pink-500"
                >
                  <Icon className="size-5" aria-hidden="true" /> {name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <section
          aria-labelledby="next-heading"
          className="mt-16 flex flex-col items-start gap-6 rounded-2xl bg-linear-to-r from-pink-600 to-violet-700 p-8 text-white shadow-lg md:flex-row md:items-center md:justify-between"
        >
          <div>
            <h2 id="next-heading" className="text-2xl font-extrabold tracking-tighter">
              Want the full picture?
            </h2>
            <p className="mt-1 text-pink-100">
              My resume covers my roles, talks and the tech I&rsquo;ve worked with.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/resume"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-medium text-pink-700 hover:bg-pink-50 focus:ring-4 focus:ring-white/50 focus:outline-none"
            >
              View my resume <FaArrowRight aria-hidden="true" />
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center rounded-lg border border-white/60 px-5 py-3 font-medium text-white hover:bg-white/10 focus:ring-4 focus:ring-white/50 focus:outline-none"
            >
              Read the blog
            </Link>
          </div>
        </section>
      </div>
    </Page>
  );
}
