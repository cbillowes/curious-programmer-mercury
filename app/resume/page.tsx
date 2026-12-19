import { IconType } from "react-icons";
import { FaCheck, FaGithub, FaGlobe, FaLinkedin } from "react-icons/fa6";
import { RiFileUserLine } from "react-icons/ri";

import { CAREER_START_YEAR, getResumeGroups } from "@/lib/resume";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { PageTitle } from "@/components/content";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { Page } from "@/components/page";
import { Timeline } from "@/components/timeline";

const contacts: { href: string; label: string; icon: IconType }[] = [
  { href: "https://curiousprogrammer.dev", label: "curiousprogrammer.dev", icon: FaGlobe },
  { href: "https://github.com/cbillowes", label: "github.com/cbillowes", icon: FaGithub },
  { href: "https://linkedin.com/in/cbouwer", label: "linkedin.com/in/cbouwer", icon: FaLinkedin },
];

export async function generateMetadata() {
  const years = new Date().getFullYear() - CAREER_START_YEAR;
  return getPageMetadata({
    title: "Resume",
    description: `A highly accomplished and passionate polyglot full-stack software engineer with ${years} years of experience delivering impactful digital solutions.`,
    slug: "/resume",
    image: "/hero/headshot.webp",
    type: "website",
  });
}

function Highlights({ title, items }: { title: string; items: string[] }) {
  const id = `highlights-${title.toLowerCase()}`;
  return (
    <section
      aria-labelledby={id}
      className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-800 print:border-0 print:p-0"
    >
      <h2
        id={id}
        className="mb-4 text-xl font-extrabold tracking-tight text-gray-900 dark:text-white print:mb-1 print:text-sm"
      >
        {title}
      </h2>
      <ul className="space-y-3 print:space-y-0">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-gray-700 dark:text-gray-300">
            <FaCheck className="mt-1 shrink-0 text-accent print:hidden" aria-hidden="true" />
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ResumePage() {
  const years = new Date().getFullYear() - CAREER_START_YEAR;

  return (
    <Page>
      <Container>
        <article className="mx-auto w-full">
          <header className="mb-2 lg:mb-4">
            <ImageContainer
              width={96}
              height={96}
              src="/headshot.webp"
              alt="Head shot of Clarice Bouwer"
              className="rounded-full border-4 border-white"
              containerClassName="mx-auto print:hidden"
              priority={true}
            />
            <p className="my-3 text-center whitespace-nowrap uppercase opacity-70 print:hidden">
              <RiFileUserLine className="inline-block p-2 text-4xl" aria-hidden="true" />
              Resume
            </p>
            <PageTitle>Clarice Bouwer</PageTitle>
            <p className="text-center text-gray-600 dark:text-gray-400">
              Senior Software Engineer at Arity Craft Limited &middot; Grand Baie, Mauritius
              &middot; Remote
            </p>
            <ul
              className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2"
              aria-label="Contact details"
            >
              {contacts.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    title={label}
                    hideExternal={true}
                    showTooltip={false}
                    className="text-gray-700 transition-colors hover:text-accent dark:text-gray-300"
                  >
                    <Icon aria-hidden="true" className="print:hidden" /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </header>

          <section id="article" aria-label="Summary" className="mx-auto mt-12 max-w-3xl print:mt-4">
            <p>
              A seasoned polyglot full-stack software engineer specializing in web development with{" "}
              {years} years of experience delivering digital solutions across industries such as
              media, event registration, cloud, virtualization, and InsureTech.
            </p>
            <p>
              Recently co-led a remote team of 15 at Cloudsure Limited and Simply Financial
              Services, building a next-generation digital life insurance platform on a
              Clojure-based Polylith architecture spanning more than 15 repositories.
            </p>
            <p>
              Proven track record highlights innovation, systems thinking, and empathetic leadership
              in guiding high-performing teams. Dedicated to writing elegant code, fostering strong
              development practices, and creating exceptional user experiences.
            </p>
          </section>

          <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3 print:grid-cols-3 print:gap-4">
            <Highlights
              title="Experience"
              items={[
                `${years} years of professional experience`,
                "Diverse skill set and industry exposure in web development",
                "UX & DevX centric approach to building products",
                "Team collaboration and leadership",
                "Strong communication, problem-solving and analytical skills",
              ]}
            />
            <Highlights
              title="Attributes"
              items={[
                "Curious, adaptable, and quick learner",
                "Creative problem solver with a growth mindset",
                "Committed to continuous learning and improvement",
                "People-first culture and team player",
                "Empathetic leader and mentor",
                "Accountable and takes ownership",
              ]}
            />
            <Highlights
              title="Values"
              items={[
                "Deliver high-value solutions while reducing waste",
                "Full ownership of work, accountability and exceed expectations",
                "Open, honest, and respectful communication",
                "Lead by listening, fostering collaboration and inspiring innovation",
                "Reduce costs and build user-centric products and features",
              ]}
            />
          </div>

          <div className="mx-auto mt-16 max-w-5xl print:mt-6">
            <Timeline groups={getResumeGroups()} />
          </div>
        </article>
      </Container>
    </Page>
  );
}
