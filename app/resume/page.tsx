import NextLink from "next/link";
import { FaDownload } from "react-icons/fa6";

import {
  getProfileSummary,
  getYearsOfExperience,
  PROFILE_CONTACTS,
  PROFILE_HEADLINE,
  PROFILE_NAME,
} from "@/lib/profile";
import { getResumeGroups } from "@/lib/resume";
import { cn, getPageMetadata } from "@/lib/utils";
import { Link } from "@/components/link";
import { Page } from "@/components/page";
import { ProfileIntro } from "@/components/profile-intro";
import { Timeline } from "@/components/timeline";

export async function generateMetadata() {
  return getPageMetadata({
    title: "Resume",
    description: `A highly accomplished and passionate polyglot full-stack software engineer with ${getYearsOfExperience()} years of experience delivering impactful digital solutions.`,
    slug: "/resume",
    image: "/hero/headshot.webp",
    type: "website",
  });
}

/** Matches the header and the about page. */
const CONTENT_WIDTH = "mx-auto max-w-sm md:max-w-3xl print:max-w-none";

const HEADING =
  "text-3xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-4xl dark:text-white";

export default function ResumePage() {
  return (
    <Page>
      <ProfileIntro title={PROFILE_NAME} tagline={PROFILE_HEADLINE}>
        <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Contact details">
          {PROFILE_CONTACTS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                title={label}
                hideExternal={true}
                showTooltip={false}
                className="text-gray-700 transition-colors hover:text-accent dark:text-gray-300 dark:hover:text-pink-400"
              >
                <Icon aria-hidden="true" className="print:hidden" /> {label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href="/resume/clarice-bouwer-resume.pdf"
          download
          className="group mt-6 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-violet-600 to-pink-600 px-5 py-2.5 font-medium text-white shadow-md transition-shadow hover:shadow-xl focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none print:hidden"
        >
          <FaDownload
            aria-hidden="true"
            className="transition-transform duration-500 ease-spring group-hover:translate-y-0.5 motion-reduce:transform-none"
          />
          Download as a PDF
        </a>
      </ProfileIntro>

      <section aria-label="Summary" className="px-4 pb-20 print:mt-4 print:p-0">
        <div
          className={cn(
            CONTENT_WIDTH,
            "space-y-4 text-lg leading-relaxed text-gray-700 dark:text-gray-300",
          )}
        >
          {getProfileSummary().map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section aria-labelledby="timeline-heading" className="px-4 pb-20 print:mt-6 print:p-0">
        <div className={CONTENT_WIDTH}>
          <div className="mb-8 print:hidden">
            <h2 id="timeline-heading" className={HEADING}>
              Where I&rsquo;ve been
            </h2>
            <p className="mt-2 text-gray-600 md:text-lg dark:text-gray-300">
              Pick a chapter, or filter by a skill to see everywhere I&rsquo;ve used it.
            </p>
          </div>
          <Timeline groups={getResumeGroups()} />
        </div>
      </section>

      <section
        aria-labelledby="next-heading"
        className="-mb-5 border-t border-gray-200 bg-white px-4 py-16 dark:border-gray-800 dark:bg-gray-950 print:hidden"
      >
        <div className={CONTENT_WIDTH}>
          <h2 id="next-heading" className={HEADING}>
            That was the serious version
          </h2>
          <p className="mt-2 text-gray-600 md:text-lg dark:text-gray-300">
            For the other one, there&rsquo;s{" "}
            <NextLink
              href="/about"
              className="font-medium text-accent underline underline-offset-4 hover:no-underline dark:text-pink-400"
            >
              a guessing game about me
            </NextLink>
            .
          </p>
        </div>
      </section>
    </Page>
  );
}
