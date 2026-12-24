/**
 * Helpers shared by the content check scripts: build the content collections,
 * load the published documents and render their markdown as the site does.
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createBuilder } from "@content-collections/core";
import * as emoji from "node-emoji";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

import { rehypeEmphasis } from "../lib/emphasis.ts";
import { rehypeFootnotes } from "../lib/footnotes.ts";
import { rehypeHeadingIds } from "../lib/headings.ts";

export const root = process.cwd();
/** The site's origin: same-origin URLs are written as paths. */
export const origin = "https://curiousprogrammer.dev";

export const collections = [
  { file: "allArticles.js", directory: "data/articles" },
  { file: "allScribbles.js", directory: "data/scribbles" },
  { file: "allCourses.js", directory: "data/courses" },
  { file: "allResumes.js", directory: "data/resume" },
];

/** Builds the content collections into .content-collections/generated. */
export async function buildContent() {
  console.log("Building content collections…");
  const builder = await createBuilder(path.join(root, "content-collections.ts"));
  await builder.build();
}

/** Loads the documents of one collection; build the collections first. */
export async function loadCollection(file) {
  const url = pathToFileURL(path.join(root, ".content-collections", "generated", file));
  const { default: documents } = await import(url.href);
  return documents;
}

/** The source file of a document, such as data/articles/2016/2016-06-09-slug.md. */
export function getSource(directory, doc) {
  return `${directory}/${doc._meta.filePath}`;
}

/** Resolves a URL as the browser would on the given page; same-origin URLs become paths. */
export function resolveUrl(src, pageSlug) {
  const url = new URL(src, `${origin}${pageSlug}`);
  return url.origin === origin ? `${url.pathname}${url.search}${url.hash}` : url.href;
}

/**
 * Renders the content with the same parser setup as components/markdown.tsx,
 * using the given component overrides, and returns the HTML.
 */
export function renderContent(content, components) {
  return renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeEmphasis, rehypeFootnotes, rehypeRaw, rehypeHeadingIds],
        components,
      },
      emoji.emojify(content),
    ),
  );
}
