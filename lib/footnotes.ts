// Kept free of imports and path aliases: scripts/content.mjs loads this file with Node.

/** The parts of a parsed HTML node (hast) used here. */
type HtmlNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HtmlNode[];
};

/** The text of a fenced `footnote` block, or undefined for any other node. */
function getFootnote(node: HtmlNode) {
  if (node.tagName !== "pre") return undefined;
  const code = node.children?.[0];
  const className = code?.properties?.className;
  if (!Array.isArray(className) || !className.includes("language-footnote")) return undefined;
  return (code?.children ?? []).map((child) => child.value ?? "").join("");
}

/**
 * Rehype plugin: turns fenced `footnote` blocks into small centred captions
 * that may contain HTML. Use it before rehype-raw, which parses that HTML.
 */
export function rehypeFootnotes() {
  return function transform(tree: HtmlNode) {
    for (const node of tree.children ?? []) {
      const footnote = getFootnote(node);
      if (footnote === undefined) {
        transform(node);
        continue;
      }
      node.tagName = "div";
      node.properties = {
        className: ["footnote", "-mt-2", "mb-4", "text-center", "text-sm", "opacity-80"],
      };
      node.children = [{ type: "raw", value: footnote.trim() }];
    }
  };
}
