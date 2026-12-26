import { Fragment } from "react";
import {
  FaBullhorn,
  FaChartLine,
  FaCheck,
  FaChild,
  FaClockRotateLeft,
  FaComments,
  FaCookieBite,
  FaEnvelope,
  FaFileLines,
  FaGithub,
  FaHandHoldingDollar,
  FaHandshake,
  FaInbox,
  FaLink,
  FaListCheck,
  FaLock,
  FaMagnifyingGlass,
  FaPlug,
  FaScaleBalanced,
  FaServer,
  FaShareNodes,
  FaSliders,
  FaUserSlash,
  FaYoutube,
} from "react-icons/fa6";

import { getPageMetadata } from "@/lib/utils";
import { CookieSettingsButton } from "@/components/cookie-banner";
import { Page } from "@/components/page";
import {
  PolicyBody,
  PolicyCards,
  PolicyContents,
  PolicyDetails,
  PolicyEmail,
  PolicyIntro,
  PolicyLink,
  PolicyList,
  PolicySection,
  PolicySubheading,
  type PolicyItem,
} from "@/components/policy";

const EMAIL = "clarice@bouwer.dev";

const UTTERANCES_POLICY = "https://github.com/utterance/utterances/blob/master/PRIVACY-POLICY.md";

const sections = {
  consent: { id: "consent", icon: FaHandshake, title: "Consent" },
  services: { id: "services", icon: FaPlug, title: "Services" },
  collect: { id: "collect", icon: FaInbox, title: "Information I collect" },
  use: { id: "use", icon: FaListCheck, title: "How I use your information" },
  sharing: { id: "sharing", icon: FaShareNodes, title: "Data sharing" },
  commenting: { id: "commenting", icon: FaComments, title: "Commenting" },
  cookies: { id: "cookies", icon: FaCookieBite, title: "Cookies and browser storage" },
  security: { id: "security", icon: FaLock, title: "Security" },
  advertising: { id: "advertising", icon: FaBullhorn, title: "Advertising" },
  "third-party": { id: "third-party", icon: FaFileLines, title: "Third-party privacy policies" },
  rights: { id: "rights", icon: FaScaleBalanced, title: "Your rights" },
  children: { id: "children", icon: FaChild, title: "Children" },
  changes: { id: "changes", icon: FaClockRotateLeft, title: "Changes to this policy" },
};

const highlights: PolicyItem[] = [
  { icon: FaBullhorn, title: "No adverts", content: "There are none. Yay!" },
  {
    icon: FaHandHoldingDollar,
    title: "Nothing for sale",
    content: <>I don&apos;t sell personal data, and I never will.</>,
  },
  {
    icon: FaUserSlash,
    title: "No accounts",
    content: "This website has no accounts, sign-ups or database of its own.",
  },
  {
    icon: FaEnvelope,
    title: "Emails stay emails",
    content: "If you write to me, I use what you send only to reply to you.",
  },
];

const services: PolicyItem[] = [
  { icon: FaServer, title: "Netlify", content: "Hosting" },
  { icon: FaChartLine, title: "Google Analytics", content: "Website analytics" },
  { icon: FaMagnifyingGlass, title: "Algolia", content: "Search" },
  { icon: FaGithub, title: "Utterances and GitHub", content: "Comments" },
  { icon: FaYoutube, title: "YouTube", content: "Embedded videos" },
];

const automatic: PolicyItem[] = [
  {
    icon: FaChartLine,
    title: "Analytics",
    content:
      "If you accept its cookies, Google Analytics records information about your visit, such as your device type, operating system, browser, approximate location, the site that referred you, the pages you view and the links you click. It also records whether you read to the end of a post, share it or copy code from it, which files you download, which music you play, what you search for, how fast pages load and any errors you run into. I use it in aggregate to see which content people read. It does not tell me who you are.",
  },
  {
    icon: FaServer,
    title: "Server logs",
    content:
      "Like every host, Netlify logs requests to the website, including IP addresses, browser type, the date and time, and the pages requested.",
  },
  {
    icon: FaMagnifyingGlass,
    title: "Search",
    content:
      "What you type into the search box is sent to Algolia to find matching content, and, if you accepted analytics, your last search goes to Google Analytics so I know what people look for.",
  },
  {
    icon: FaSliders,
    title: "Preferences",
    content:
      "Your light or dark mode choice, whether the sidebar is open, the music volume and your answer to the cookie notice are stored in your browser. They stay on your device.",
  },
];

const uses = [
  "To run and maintain the website",
  "To understand which content is useful, so I can write better content",
  "To read, moderate and reply to comments",
  "To reply to your emails",
  "To remember your preferences",
];

const storage: PolicyItem[] = [
  {
    icon: FaCookieBite,
    title: "Cookie notice",
    content:
      "When you accept or decline, this website stores your answer in a cookie for one year so that it doesn’t ask again.",
  },
  {
    icon: FaSliders,
    title: "Preferences",
    content:
      "Your theme, sidebar and music volume settings are kept in your browser’s local storage.",
  },
  {
    icon: FaChartLine,
    title: "Google Analytics",
    content:
      "Only if you accept: sets cookies to tell visits apart and to recognise returning visitors.",
  },
  {
    icon: FaGithub,
    title: "Utterances",
    content: "Sets a cookie for your GitHub API token when you sign in to comment.",
  },
  {
    icon: FaYoutube,
    title: "YouTube",
    content: "Embedded videos may set cookies when a page that contains one loads.",
  },
];

const policies = [
  <PolicyLink key="netlify" href="https://www.netlify.com/privacy/">
    Netlify
  </PolicyLink>,
  <Fragment key="analytics">
    <PolicyLink href="https://support.google.com/analytics/answer/6004245">
      Google Analytics
    </PolicyLink>{" "}
    (you can opt out with the{" "}
    <PolicyLink href="https://tools.google.com/dlpage/gaoptout">
      Google Analytics opt-out add-on
    </PolicyLink>
    )
  </Fragment>,
  <PolicyLink key="algolia" href="https://www.algolia.com/policies/privacy/">
    Algolia
  </PolicyLink>,
  <PolicyLink key="utterances" href={UTTERANCES_POLICY}>
    Utterances
  </PolicyLink>,
  <PolicyLink
    key="github"
    href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
  >
    GitHub
  </PolicyLink>,
  <PolicyLink key="youtube" href="https://policies.google.com/privacy">
    YouTube (Google)
  </PolicyLink>,
];

const requests = [
  "tell you whether I have emails from you and send you a copy of them",
  "delete them",
];

export async function generateMetadata() {
  return getPageMetadata({
    title: "Privacy Policy",
    description:
      "How Curious Programmer, my personal engineering blog, handles your information: what is collected, by whom and why.",
    slug: "/privacy",
    image: "/hero/privacy-policy.webp",
    type: "website",
  });
}

export default function PrivacyPage() {
  return (
    <Page>
      <PolicyIntro
        title="Privacy Policy"
        tagline="Who collects what, and why."
        updated="2026-12-26"
      />
      <PolicyBody>
        <div className="space-y-5">
          <p>
            Curious Programmer, at <strong>curiousprogrammer.dev</strong>, is my personal
            engineering blog. I&apos;m Clarice Bouwer, and I own and run it. This policy explains
            what information is collected when you visit, who collects it and what it is used for.
          </p>
          <p>
            If you have questions about this policy, email me at <PolicyEmail address={EMAIL} />.
          </p>
          <p>
            This policy applies only to this website. It does not cover information collected
            offline or through any other channel.
          </p>
        </div>
        <section aria-labelledby="glance-heading" className="space-y-5">
          <h2
            id="glance-heading"
            className="text-2xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white"
          >
            At a glance
          </h2>
          <PolicyCards items={highlights} />
          <PolicyContents sections={Object.values(sections)} />
        </section>
        <PolicySection {...sections.consent}>
          <p>By using this website, you agree to this policy.</p>
          <p>
            Analytics is separate: Google Analytics doesn&apos;t load unless you accept its cookies,
            and the website works the same if you decline. You can change your mind at any time.
          </p>
          <CookieSettingsButton />
        </PolicySection>
        <PolicySection {...sections.services}>
          <p>The website relies on these third-party services:</p>
          <PolicyCards items={services} />
        </PolicySection>
        <PolicySection {...sections.collect}>
          <PolicySubheading>Information you offer</PolicySubheading>
          <p>
            If you email me, I receive your name, email address, the contents of your message, any
            attachments and anything else you choose to send. I use it only to reply to you.
          </p>
          <p>
            I don&apos;t collect any information for newsletters or sign-ups. I did in the past, but
            that information has been purged.
          </p>
          <PolicySubheading>Information collected automatically</PolicySubheading>
          <PolicyDetails items={automatic} />
        </PolicySection>
        <PolicySection {...sections.use}>
          <PolicyList items={uses.map((content) => ({ icon: FaCheck, content }))} />
        </PolicySection>
        <PolicySection {...sections.sharing}>
          <p>
            I don&apos;t sell your personal data or share it with advertisers or marketing services.
            The services listed above process data only to provide their part of the website.
          </p>
        </PolicySection>
        <PolicySection {...sections.commenting}>
          <p>
            Comments are powered by <PolicyLink href="https://utteranc.es">Utterances</PolicyLink>.
            To comment, you sign in with your GitHub account. Your comment is stored as a comment on
            a GitHub issue in the public{" "}
            <PolicyLink href="https://github.com/cbillowes/curious-programmer-mercury">
              cbillowes/curious-programmer-mercury
            </PolicyLink>{" "}
            repository, so it is public and shows your GitHub username. You can edit or delete it on
            GitHub at any time.
          </p>
          <p>
            Utterances says it does not collect any personal information or log, write or retain any
            data. It sets a cookie to store your GitHub API token so that you stay signed in. Read
            their <PolicyLink href={UTTERANCES_POLICY}>privacy policy</PolicyLink> for details.
          </p>
        </PolicySection>
        <PolicySection {...sections.cookies}>
          <PolicyDetails items={storage} />
          <p>
            You can block or delete cookies in your browser settings. Your browser&apos;s help pages
            explain how.
          </p>
          <p>
            It&apos;s okay to decline analytics or to use an ad blocker. If you do, please drop me a
            line at <PolicyEmail address={EMAIL} /> to tell me what you think of the content. It
            helps me produce better work and get an idea of how many people read the site.
          </p>
        </PolicySection>
        <PolicySection {...sections.security}>
          <p>
            This website has no accounts, sign-ups or database of its own, so I don&apos;t keep
            personal data beyond the emails you send me. The data the services above collect is
            stored and protected by them under their own privacy policies.
          </p>
        </PolicySection>
        <PolicySection {...sections.advertising}>
          <p>There are no adverts. Yay!</p>
        </PolicySection>
        <PolicySection {...sections["third-party"]}>
          <p>
            This policy doesn&apos;t apply to other websites or services. Read their privacy
            policies to learn how they handle your data and how to opt out of their tracking.
          </p>
          <PolicyList items={policies.map((content) => ({ icon: FaLink, content }))} />
        </PolicySection>
        <PolicySection {...sections.rights}>
          <p>
            Depending on where you live, data protection laws such as the GDPR and the CCPA give you
            rights over your personal data. The only personal data I hold myself is the emails you
            send me, so you can ask me to:
          </p>
          <PolicyList items={requests.map((content) => ({ icon: FaCheck, content }))} />
          <p>
            To make a request, email me at <PolicyEmail address={EMAIL} />. I will respond within
            one month.
          </p>
          <p>
            Analytics data, server logs and search queries are held by Google, Netlify and Algolia,
            and I can&apos;t link them to you. Your comments are on GitHub, where you can edit or
            delete them yourself. To exercise your rights over that data, use those services&apos;
            tools or contact them directly.
          </p>
          <p>I don&apos;t sell personal data, and I never will.</p>
        </PolicySection>
        <PolicySection {...sections.children}>
          <p>
            Protecting children online matters to me. I encourage parents and guardians to observe,
            take part in, and monitor and guide their children&apos;s online activity.
          </p>
          <p>
            There may be the odd swear word, but I keep it to a minimum. Parental guidance is still
            advised.
          </p>
        </PolicySection>
        <PolicySection {...sections.changes}>
          <p>When this policy changes, I update this page and the date at the top.</p>
        </PolicySection>
      </PolicyBody>
    </Page>
  );
}
