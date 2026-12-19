import NextLink from "next/link";
import { FaNodeJs } from "react-icons/fa";
import { FaArrowRight, FaGithub, FaLinkedin, FaStackOverflow } from "react-icons/fa6";
import { RiNextjsFill, RiUser3Line } from "react-icons/ri";
import { SiClojure, SiGooglecloud } from "react-icons/si";

import { getArticles } from "@/lib/articles";
import { getCourses } from "@/lib/courses";
import { CAREER_START_YEAR } from "@/lib/resume";
import { getScribbles } from "@/lib/scribbles";
import { cn, getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { PageTitle } from "@/components/content";
import { Hero } from "@/components/hero";
import { Link } from "@/components/link";
import { Page } from "@/components/page";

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
    image: "/hero/hero.webp",
    type: "website",
  });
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
        <NextLink href={href} className={cn(className, "transition-colors hover:border-accent")}>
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
    <Page width="narrow">
      <Hero image="/hero/hero.webp" title="Clarice Bouwer" />
      <Container>
        <article className="mx-auto w-full">
          <header className="mb-2 lg:mb-4">
            <p className="my-3 text-center whitespace-nowrap uppercase opacity-70">
              <RiUser3Line className="inline-block p-2 text-4xl" aria-hidden="true" />
              About me
            </p>
            <PageTitle>Hi, I&rsquo;m Clarice Bouwer.</PageTitle>
            <p className="text-center text-gray-600 dark:text-gray-400">
              Senior Software Engineer at Arity Craft Limited &middot; Grand Baie, Mauritius
              &middot; Remote
            </p>
            <ul className="flex flex-wrap justify-center" aria-label="Tech I enjoy">
              {tools.map(({ href, name, icon: Icon }) => (
                <li key={name}>
                  <Link
                    href={href}
                    title={name}
                    hideExternal={true}
                    showTooltip={false}
                    className="mx-1 mt-4 inline-flex items-center gap-2 rounded bg-yellow-300 px-4 py-1 text-yellow-900 transition-colors hover:bg-pink-600 hover:text-white"
                  >
                    <Icon aria-hidden="true" /> {name}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-8 mb-6 flex justify-center gap-6" aria-label="Find me online">
              {socials.map(({ href, name, icon: Icon }) => (
                <li key={name}>
                  <Link
                    href={href}
                    title={name}
                    hideExternal={true}
                    showTooltip={false}
                    className="text-gray-500 transition-colors hover:text-accent dark:text-gray-400 dark:hover:text-accent"
                  >
                    <Icon className="size-7" aria-hidden="true" />
                    <span className="sr-only">{name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </header>

          <section id="article" className="mx-auto max-w-3xl">
            <h2>My story</h2>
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

            <h2>Why I write</h2>
            <p>
              I learn things, then I share knowledge. I&rsquo;ve been writing on Curious Programmer
              since {BLOG_START_YEAR}, covering everything from soft skills and team dynamics to
              Clojure, JavaScript and the tools I use every day. ✨
            </p>
          </section>

          <ul className="mx-auto mb-12 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
            <Stat value={year - BLOG_START_YEAR} label="Years of writing" />
            <Stat value={getArticles().length} label="Articles" href="/blog" />
            <Stat value={getScribbles().length} label="Scribbles" href="/scribbles" />
            <Stat value={getCourses().length} label="Courses" href="/courses" />
          </ul>

          <section
            aria-labelledby="next-heading"
            className="mx-auto flex max-w-3xl flex-col items-start gap-6 rounded-2xl bg-linear-to-r from-pink-600 to-violet-700 p-8 text-white shadow-lg md:flex-row md:items-center md:justify-between"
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
        </article>
      </Container>
    </Page>
  );
}
