import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { Link } from "@/components/link";
import { Page } from "@/components/page";
import { PageHeading } from "@/components/page-heading";
import { Table } from "@/components/table";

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
      <Container>
        <PageHeading>Privacy Policy</PageHeading>
        <div id="article" className="mx-auto max-w-3xl px-4">
          <p>
            Curious Programmer, at <strong>curiousprogrammer.dev</strong>, is my personal
            engineering blog. I&apos;m Clarice Bouwer, and I own and run it. This policy explains
            what information is collected when you visit, who collects it and what it is used for.
          </p>
          <p>Last updated: 22 December 2026</p>
          <p>
            If you have questions about this policy, email me at{" "}
            <a href="mailto:clarice@bouwer.dev">clarice@bouwer.dev</a>.
          </p>
          <p>
            This policy applies only to this website. It does not cover information collected
            offline or through any other channel.
          </p>
          <h2>Consent</h2>
          <p>By using this website, you agree to this policy.</p>
          <h2>Services</h2>
          <p>The website relies on these third-party services:</p>
          <Table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Netlify</td>
                <td>Hosting</td>
              </tr>
              <tr>
                <td>Google Analytics</td>
                <td>Website analytics</td>
              </tr>
              <tr>
                <td>Algolia</td>
                <td>Search</td>
              </tr>
              <tr>
                <td>Utterances and GitHub</td>
                <td>Comments</td>
              </tr>
              <tr>
                <td>YouTube</td>
                <td>Embedded videos</td>
              </tr>
            </tbody>
          </Table>
          <h2>Information I collect</h2>
          <h3>Information you offer</h3>
          <p>
            If you email me, I receive your name, email address, the contents of your message, any
            attachments and anything else you choose to send. I use it only to reply to you.
          </p>
          <p>
            I don&apos;t collect any information for newsletters or sign-ups. I did in the past, but
            that information has been purged.
          </p>
          <h3>Information collected automatically</h3>
          <p>
            <strong>Analytics</strong>: Google Analytics records information about your visit, such
            as your device type, operating system, browser, approximate location, the site that
            referred you, the pages you view and the links you click. I use it in aggregate to see
            which content people read. It does not tell me who you are.
          </p>
          <p>
            <strong>Server logs</strong>: like every host, Netlify logs requests to the website,
            including IP addresses, browser type, the date and time, and the pages requested.
          </p>
          <p>
            <strong>Search</strong>: what you type into the search box is sent to Algolia to find
            matching content.
          </p>
          <p>
            <strong>Preferences</strong>: your light or dark mode choice, whether the sidebar is
            open and whether you have dismissed the cookie notice are stored in your browser. They
            stay on your device.
          </p>
          <h2>How I use your information</h2>
          <ul>
            <li>To run and maintain the website</li>
            <li>To understand which content is useful, so I can write better content</li>
            <li>To read, moderate and reply to comments</li>
            <li>To reply to your emails</li>
            <li>To remember your preferences</li>
          </ul>
          <h2>Data sharing</h2>
          <p>
            I don&apos;t sell your personal data or share it with advertisers or marketing services.
            The services listed above process data only to provide their part of the website.
          </p>
          <h2>Commenting</h2>
          <p>
            Comments are powered by <Link href="https://utteranc.es">Utterances</Link>. To comment,
            you sign in with your GitHub account. Your comment is stored as a comment on a GitHub
            issue in the public{" "}
            <Link href="https://github.com/cbillowes/curious-programmer-mercury">
              cbillowes/curious-programmer-mercury
            </Link>{" "}
            repository, so it is public and shows your GitHub username. You can edit or delete it on
            GitHub at any time.
          </p>
          <p>
            Utterances says it does not collect any personal information or log, write or retain any
            data. It sets a cookie to store your GitHub API token so that you stay signed in. Read
            their{" "}
            <Link href="https://github.com/utterance/utterances/blob/master/PRIVACY-POLICY.md">
              privacy policy
            </Link>{" "}
            for details.
          </p>
          <h2>Cookies and browser storage</h2>
          <ul>
            <li>
              <strong>Cookie notice</strong>: when you dismiss the cookie notice, this website
              stores a cookie for one year so that it doesn&apos;t show the notice again.
            </li>
            <li>
              <strong>Preferences</strong>: your theme and sidebar settings are kept in your
              browser&apos;s local storage.
            </li>
            <li>
              <strong>Google Analytics</strong>: sets cookies to tell visits apart and to recognise
              returning visitors.
            </li>
            <li>
              <strong>Utterances</strong>: sets a cookie for your GitHub API token when you sign in
              to comment.
            </li>
            <li>
              <strong>YouTube</strong>: embedded videos may set cookies when a page that contains
              one loads.
            </li>
          </ul>
          <p>
            You can block or delete cookies in your browser settings. Your browser&apos;s help pages
            explain how.
          </p>
          <p>
            It&apos;s okay to use an ad blocker to stop analytics from loading. If you do, please
            drop me a line at <a href="mailto:clarice@bouwer.dev">clarice@bouwer.dev</a> to tell me
            what you think of the content. It helps me produce better work and get an idea of how
            many people read the site.
          </p>
          <h2>Security</h2>
          <p>
            This website has no accounts, sign-ups or database of its own, so I don&apos;t keep
            personal data beyond the emails you send me. The data the services above collect is
            stored and protected by them under their own privacy policies.
          </p>
          <h2>Advertising</h2>
          <p>There are no adverts. Yay!</p>
          <h2>Third-party privacy policies</h2>
          <p>
            This policy doesn&apos;t apply to other websites or services. Read their privacy
            policies to learn how they handle your data and how to opt out of their tracking.
          </p>
          <ul>
            <li>
              <Link href="https://www.netlify.com/privacy/">Netlify</Link>
            </li>
            <li>
              <Link href="https://support.google.com/analytics/answer/6004245">
                Google Analytics
              </Link>{" "}
              (you can opt out with the{" "}
              <Link href="https://tools.google.com/dlpage/gaoptout">
                Google Analytics opt-out add-on
              </Link>
              )
            </li>
            <li>
              <Link href="https://www.algolia.com/policies/privacy/">Algolia</Link>
            </li>
            <li>
              <Link href="https://github.com/utterance/utterances/blob/master/PRIVACY-POLICY.md">
                Utterances
              </Link>
            </li>
            <li>
              <Link href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
                GitHub
              </Link>
            </li>
            <li>
              <Link href="https://policies.google.com/privacy">YouTube (Google)</Link>
            </li>
          </ul>
          <h2>Your rights</h2>
          <p>
            Depending on where you live, data protection laws such as the GDPR and the CCPA give you
            rights over your personal data. The only personal data I hold myself is the emails you
            send me, so you can ask me to:
          </p>
          <ul>
            <li>tell you whether I have emails from you and send you a copy of them</li>
            <li>delete them</li>
          </ul>
          <p>
            To make a request, email me at{" "}
            <a href="mailto:clarice@bouwer.dev">clarice@bouwer.dev</a>. I will respond within one
            month.
          </p>
          <p>
            Analytics data, server logs and search queries are held by Google, Netlify and Algolia,
            and I can&apos;t link them to you. Your comments are on GitHub, where you can edit or
            delete them yourself. To exercise your rights over that data, use those services&apos;
            tools or contact them directly.
          </p>
          <p>I don&apos;t sell personal data, and I never will.</p>
          <h2>Children</h2>
          <p>
            Protecting children online matters to me. I encourage parents and guardians to observe,
            take part in, and monitor and guide their children&apos;s online activity.
          </p>
          <p>
            There may be the odd swear word, but I keep it to a minimum. Parental guidance is still
            advised.
          </p>
          <h2>Changes to this policy</h2>
          <p>When this policy changes, I update this page and the date at the top.</p>
        </div>
      </Container>
    </Page>
  );
}
