/** A statement about me for the "Fact or fib?" game, and the post that tells the full story. */
export type AboutClaim = {
  statement: string;
  isFact: boolean;
  truth: string;
  href: string;
  post: string;
};

export const aboutClaims: AboutClaim[] = [
  {
    statement: "I got my first Clojure lesson at a trampoline park.",
    isFact: true,
    truth: "My friend Len taught me the basics on a napkin while his daughter bounced around.",
    href: "/blog/my-wonderland-from-net-to-clojure",
    post: "My Wonderland From .NET to Clojure",
  },
  {
    statement: "Public speaking comes naturally to me.",
    isFact: false,
    truth:
      "At my first conference talk I was shaking and wanted to run away. People told me I didn’t look nervous. I was very nervous.",
    href: "/blog/the-fear-behind-the-scenes",
    post: "The Fear Behind the Scenes",
  },
  {
    statement: "I found a security hole in my router because I thought it was ugly.",
    isFact: true,
    truth:
      "I only wanted to restyle its web page. Then I found out that anyone could log in to it from the outside, and the colours had to wait.",
    href: "/blog/how-i-discovered-a-security-vulnerability-with-our-router",
    post: "How I Discovered a Security Vulnerability With Our Router",
  },
  {
    statement: "I built this blog once and got it right the first time.",
    isFact: false,
    truth:
      "I rebuilt the first version from scratch several times, because it had to be “perfect” before anyone saw it.",
    href: "/blog/rubyfuza-2017-conference",
    post: "Rubyfuza 2017 Conference",
  },
  {
    statement: "I once deleted an about page, then needed it back.",
    isFact: true,
    truth:
      "I wasn’t happy with it, so I deleted the lot. Months later I was playing detective in Git to find it again. This page is living dangerously.",
    href: "/blog/how-can-i-find-deleted-stuff-in-git",
    post: "How Can I Find Deleted Stuff in Git?",
  },
  {
    statement: "I’ve been a Mac person from the start.",
    isFact: false,
    truth:
      "I was a Microsoft junkie for 20 years and thought Macs were backwards. Then a new job handed me a MacBook Pro, and I took to it like a fish to water.",
    href: "/blog/look-i-have-a-macbook-pro-now",
    post: "Look, I Have a MacBook Pro Now",
  },
];
