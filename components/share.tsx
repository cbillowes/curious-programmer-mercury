import type { IconType } from "react-icons";
import { FaHackerNewsSquare, FaRedditSquare, FaWhatsappSquare } from "react-icons/fa";
import {
  FaBluesky,
  FaFacebook,
  FaLinkedin,
  FaMastodon,
  FaSquareThreads,
  FaTelegram,
} from "react-icons/fa6";

import { getShareUrl, trackEvent } from "@/lib/analytics";
import { WEBSITE_URL } from "@/lib/config";
import { cn } from "@/lib/utils";

const ROUND = "rounded-full hover:border-white hover:bg-white";
const SQUARE = "rounded-md hover:bg-white";

type Network = {
  name: string;
  icon: IconType;
  className?: string;
  iconClassName: string;
  /** Both `title` and `url` are already encoded. */
  getHref: (title: string, url: string) => string;
};

const networks: Network[] = [
  {
    name: "Mastodon",
    icon: FaMastodon,
    className: ROUND,
    iconClassName: "hover:text-[#1877F2] hover:dark:text-[#1877F2]",
    getHref: (title, url) => `https://tootpick.org/#text=${title}%20-%20${url}`,
  },
  {
    name: "Facebook",
    icon: FaFacebook,
    className: ROUND,
    iconClassName: "hover:text-[#1877F2] hover:dark:text-[#1877F2]",
    getHref: (_, url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  },
  {
    name: "LinkedIn",
    icon: FaLinkedin,
    className: SQUARE,
    iconClassName: "hover:text-[#0077B5] hover:dark:text-[#0077B5]",
    getHref: (_, url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  },
  {
    name: "Bluesky",
    icon: FaBluesky,
    iconClassName: "hover:text-[#0085ff] hover:dark:text-[#0085ff]",
    getHref: (title, url) => `https://bsky.app/intent/compose?text=${title}%20-%20${url}`,
  },
  {
    name: "Threads",
    icon: FaSquareThreads,
    className: SQUARE,
    iconClassName: "hover:text-[#000000] hover:dark:text-[#000000]",
    getHref: (title, url) => `https://www.threads.net/intent/post?url=${url}&text=${title}`,
  },
  {
    name: "Reddit",
    icon: FaRedditSquare,
    className: SQUARE,
    iconClassName: "hover:text-[#FF4500] hover:dark:text-[#FF4500]",
    getHref: (title, url) => `https://www.reddit.com/submit?url=${url}&title=${title}`,
  },
  {
    name: "Hacker News",
    icon: FaHackerNewsSquare,
    className: SQUARE,
    iconClassName: "hover:text-[#fd6600] hover:dark:text-[#fd6600]",
    getHref: (title, url) => `https://news.ycombinator.com/submitlink?u=${url}&t=${title}`,
  },
  {
    name: "WhatsApp",
    icon: FaWhatsappSquare,
    className: SQUARE,
    iconClassName: "hover:text-[#075E54] hover:dark:text-[#075E54]",
    getHref: (_, url) => `https://api.whatsapp.com/send/?text=${url}`,
  },
  {
    name: "Telegram",
    icon: FaTelegram,
    className: ROUND,
    iconClassName: "hover:text-[#24A1DE] hover:dark:text-[#24A1DE]",
    getHref: (title, url) => `https://telegram.me/share/url?url=${url}&text=${title}`,
  },
];

export function ShareWidget({ title, url }: { title: string; url: string }) {
  return (
    <section className="mt-8 p-8 print:hidden">
      <h2 className="mx-2 mb-8 text-center">Share this page on…</h2>
      <ul className="flex w-full flex-wrap items-center justify-center gap-8">
        {networks.map(({ name, icon: Icon, className, iconClassName, getHref }) => (
          <li key={name}>
            <a
              href={getHref(
                encodeURIComponent(title),
                encodeURIComponent(getShareUrl(`${WEBSITE_URL}${url}`, name)),
              )}
              rel="nofollow noopener noreferrer"
              target="_blank"
              aria-label={`Share on ${name}`}
              onClick={() => trackEvent("share", { method: name, content_type: "page" })}
              className={cn("block border-2 border-transparent", className)}
            >
              <Icon
                aria-hidden="true"
                className={cn("text-4xl text-gray-700 dark:text-gray-200", iconClassName)}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
