// Kept free of imports and path aliases: scripts/content.mjs loads this file with Node.

/** The parts of a parsed HTML node (hast) used here. */
type HtmlNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HtmlNode[];
};

// `!` for plain emphasis, or a type: `[!WARNING]`, `[!ALERT]` or `[!NOTE]`.
const MARKER = /^(?:!|\[!(WARNING|ALERT|NOTE)\])[ \t]*/;
const LINE_MARKERS = /\n(?:!|\[!(?:WARNING|ALERT|NOTE)\])[ \t]*/g;

const isParagraph = (node: HtmlNode) => node.tagName === "p";

/** The marker that starts a blockquote written as emphasis, or null for any other node. */
function matchMarker(node: HtmlNode) {
  if (node.tagName !== "blockquote") return null;
  const first = node.children?.find((child) => child.type === "element");
  const text = first && isParagraph(first) ? first.children?.[0] : undefined;
  return text?.type === "text" ? MARKER.exec(text.value ?? "") : null;
}

/** Whether a paragraph holds nothing but white space. */
function isBlank(paragraph: HtmlNode) {
  return (paragraph.children ?? []).every((child) => child.type === "text" && !child.value?.trim());
}

/** Removes the marker that starts each line of a paragraph, but not one inside a line. */
function removeMarkers(paragraph: HtmlNode) {
  let atLineStart = true;
  for (const child of paragraph.children ?? []) {
    if (child.type === "text") {
      const value = child.value ?? "";
      const unmarked = atLineStart ? value.replace(MARKER, "") : value;
      child.value = unmarked.replace(LINE_MARKERS, "\n");
      atLineStart = value.endsWith("\n");
    } else {
      atLineStart = false;
    }
  }
}

/**
 * Rehype plugin: turns blocks that start with `>!` or a type, such as
 * `> [!WARNING]`, into emphasised text. Markdown reads them as quotes, which they
 * are not, so they become a <div>. The type is kept in `data-type` for
 * components/callout.tsx.
 */
export function rehypeEmphasis() {
  return function transform(tree: HtmlNode) {
    for (const node of tree.children ?? []) {
      const marker = matchMarker(node);
      if (marker) {
        node.tagName = "div";
        node.properties = {
          className: ["emphasis"],
          ...(marker[1] && { dataType: marker[1].toLowerCase() }),
        };
        node.children?.filter(isParagraph).forEach(removeMarkers);
        // A marker on a line of its own leaves an empty paragraph behind.
        node.children = node.children?.filter((child) => !isParagraph(child) || !isBlank(child));
      }
      transform(node);
    }
  };
}
