import { getShareUrl } from "@/lib/analytics";
import { WEBSITE_URL } from "@/lib/config";

// Longer quotes are linked to by their first and last words instead of in full.
const MAX_EXACT_LENGTH = 100;
const EDGE_WORDS = 5;
// Leaves room for the link within the character limits of X and Bluesky.
const MAX_POST_QUOTE_LENGTH = 220;

/** The quote with any word that was only partly selected at either end completed. */
function completeWords(text: string, range: Range) {
  const { startContainer, startOffset, endContainer, endOffset } = range;
  const before =
    startContainer instanceof Text
      ? startContainer.data.slice(0, startOffset).match(/[\p{L}\p{N}'’]*$/u)?.[0]
      : "";
  const after =
    endContainer instanceof Text && endOffset > 0
      ? endContainer.data.slice(endOffset).match(/^[\p{L}\p{N}'’]*/u)?.[0]
      : "";
  return `${before ?? ""}${text}${after ?? ""}`;
}

// Dashes have a meaning of their own in a text fragment.
const encodeFragment = (text: string) => encodeURIComponent(text).replace(/-/g, "%2D");

/**
 * A link to the page that scrolls to the quote and highlights it, in browsers
 * that support text fragments. Others simply open the page.
 */
export function getQuoteUrl(slug: string, text: string, range: Range) {
  const lines = completeWords(text, range)
    .split(/[\n\t]+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const firstWords = lines[0].split(/\s+/);
  const lastWords = lines[lines.length - 1].split(/\s+/);
  // An exact match can't cross from one paragraph into the next.
  const isExact =
    lines.length === 1 &&
    (lines[0].length <= MAX_EXACT_LENGTH || firstWords.length <= EDGE_WORDS * 2);
  const fragment = isExact
    ? encodeFragment(lines[0])
    : [firstWords.slice(0, EDGE_WORDS), lastWords.slice(-EDGE_WORDS)]
        .map((words) => encodeFragment(words.join(" ")))
        .join(",");
  return `${WEBSITE_URL}${slug}#:~:text=${fragment}`;
}

/** Where a quote can be shared. LinkedIn and Facebook only accept a link. */
export function getQuoteShareLinks(title: string, text: string, url: string) {
  const short =
    text.length > MAX_POST_QUOTE_LENGTH
      ? `${text.slice(0, MAX_POST_QUOTE_LENGTH).trimEnd()}…`
      : text;
  const post = encodeURIComponent(`“${short}”`);
  const getLink = (network: string) => encodeURIComponent(getShareUrl(url, network));
  const getMessage = (network: string) =>
    `${encodeURIComponent(`“${text}”\n\n`)}${getLink(network)}`;
  return [
    { name: "X", href: `https://x.com/intent/post?text=${post}&url=${getLink("X")}` },
    {
      name: "Bluesky",
      href: `https://bsky.app/intent/compose?text=${post}%20${getLink("Bluesky")}`,
    },
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${getLink("LinkedIn")}`,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${getLink("Facebook")}`,
    },
    { name: "WhatsApp", href: `https://api.whatsapp.com/send/?text=${getMessage("WhatsApp")}` },
    {
      name: "Email",
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${getMessage("Email")}`,
    },
  ];
}
