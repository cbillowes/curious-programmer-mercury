// Kept free of imports and path aliases: scripts/content.mjs loads this file with Node.

/** The parts of a parsed HTML node (hast) used here. */
type HtmlNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HtmlNode[];
};

export type Heading = { id: string; text: string; level: number };

// The levels that get an id and are listed in a page's contents.
const HEADING_TAGS = ["h2", "h3", "h4"];

function getText(node: HtmlNode, skipLinks: boolean): string {
  if (node.type === "text") return node.value ?? "";
  if (skipLinks && node.tagName === "a") return "";
  return (node.children ?? []).map((child) => getText(child, skipLinks)).join("");
}

/** A heading's text without a trailing "(more)" link, unless a link is all there is. */
function getHeadingText(node: HtmlNode) {
  return getText(node, true).trim() || getText(node, false).trim();
}

function findHeadings(node: HtmlNode): HtmlNode[] {
  if (node.tagName && HEADING_TAGS.includes(node.tagName)) return [node];
  return (node.children ?? []).flatMap(findHeadings);
}

/** Rehype plugin: gives every heading an id made from its text, numbered when it repeats. */
export function rehypeHeadingIds() {
  return (tree: HtmlNode) => {
    const used = new Set<string>();
    for (const heading of findHeadings(tree)) {
      const base =
        getHeadingText(heading)
          .replace(/[^A-Za-z0-9-]+/g, "-")
          .toLowerCase() || "section";
      let id = base;
      for (let count = 2; used.has(id); count++) id = `${base}-${count}`;
      used.add(id);
      heading.properties = { ...heading.properties, id };
    }
  };
}

/** Rehype plugin: replaces the content with a <nav> that holds only its headings. */
export function rehypeOutline() {
  return (tree: HtmlNode) => {
    tree.children = [
      { type: "element", tagName: "nav", properties: {}, children: findHeadings(tree) },
    ];
  };
}

/** The headings in a node, once rehypeHeadingIds has given them their ids. */
export function getHeadings(node: HtmlNode): Heading[] {
  return findHeadings(node).map((heading) => ({
    id: String(heading.properties?.id),
    text: getHeadingText(heading),
    level: Number(heading.tagName?.slice(1)),
  }));
}
