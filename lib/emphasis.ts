// Kept free of imports and path aliases: scripts/content.mjs loads this file with Node.

/** The parts of a parsed HTML node (hast) used here. */
type HtmlNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HtmlNode[];
};

const isParagraph = (node: HtmlNode) => node.tagName === "p";

/** Whether a blockquote was written with `>!`: its first paragraph starts with the marker. */
function isEmphasis(node: HtmlNode) {
  if (node.tagName !== "blockquote") return false;
  const first = node.children?.find((child) => child.type === "element");
  const text = first && isParagraph(first) ? first.children?.[0] : undefined;
  return text?.type === "text" && text.value?.startsWith("!") === true;
}

/** Removes the `!` that starts each line of a paragraph, but not one inside a line. */
function removeMarkers(paragraph: HtmlNode) {
  let atLineStart = true;
  for (const child of paragraph.children ?? []) {
    if (child.type === "text") {
      const value = child.value ?? "";
      const unmarked = atLineStart ? value.replace(/^![ \t]*/, "") : value;
      child.value = unmarked.replace(/\n![ \t]*/g, "\n");
      atLineStart = value.endsWith("\n");
    } else {
      atLineStart = false;
    }
  }
}

/**
 * Rehype plugin: turns blocks written with `>!` into emphasised text. Markdown
 * reads them as quotes, which they are not, so they become a plain <div>.
 */
export function rehypeEmphasis() {
  return function transform(tree: HtmlNode) {
    for (const node of tree.children ?? []) {
      if (isEmphasis(node)) {
        node.tagName = "div";
        node.properties = { className: ["emphasis"] };
        node.children?.filter(isParagraph).forEach(removeMarkers);
      }
      transform(node);
    }
  };
}
