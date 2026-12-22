import NextLink from "next/link";
import { FaArrowRight } from "react-icons/fa6";

import { getArticles } from "@/lib/articles";
import { getPageMetadata, toDateString } from "@/lib/utils";
import { NotFoundMessage } from "@/components/not-found";
import { Page } from "@/components/page";
import { STATUS_CONTENT_WIDTH } from "@/components/status";

/** How many featured articles to suggest instead. */
const SUGGESTIONS = 5;

export async function generateMetadata() {
  return getPageMetadata({
    title: "Not Found",
    description:
      "The page you are looking for could not be found. Explore featured articles instead.",
    slug: "/404",
    image: "/hero/home.png",
    type: "website",
  });
}

export default async function NotFoundPage() {
  const suggestions = getArticles()
    .filter((a) => a.featured)
    .sort((a, b) => b.number - a.number)
    .slice(0, SUGGESTIONS);

  return (
    <Page>
      <NotFoundMessage />
      {suggestions.length > 0 && (
        <section aria-labelledby="suggestions-heading" className="px-4 pb-16">
          <div className={STATUS_CONTENT_WIDTH}>
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2
                id="suggestions-heading"
                className="text-2xl font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white"
              >
                Featured reads instead
              </h2>
              <NextLink
                href="/blog"
                className="inline-flex items-center gap-2 font-medium whitespace-nowrap text-accent hover:text-accent/75"
              >
                All articles <FaArrowRight aria-hidden="true" />
              </NextLink>
            </div>
            <ul className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-800 dark:bg-gray-800">
              {suggestions.map(({ slug, number, title, date, timeToRead }) => (
                <li key={slug}>
                  <NextLink
                    href={slug}
                    className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none dark:hover:bg-gray-700/50 dark:focus-visible:bg-gray-700/50"
                  >
                    <span className="w-12 shrink-0 font-mono text-sm font-semibold text-pink-600 dark:text-pink-400">
                      #{number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold tracking-tight text-gray-900 group-hover:text-accent dark:text-white">
                        {title}
                      </span>
                      <span className="block text-sm text-gray-500 dark:text-gray-400">
                        {toDateString(date)} &middot; {timeToRead} min read
                      </span>
                    </span>
                    <FaArrowRight
                      aria-hidden="true"
                      className="shrink-0 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-accent motion-reduce:transition-none"
                    />
                  </NextLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </Page>
  );
}
