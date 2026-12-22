/**
 * Checks every link listed in data/checks/links.txt (written by scripts/list-links.mjs).
 *
 * Same-site links are checked against the site itself: the static pages in app/,
 * the pages of the content collections, the blog and scribble years, the tag pages
 * and the files in public/. A #fragment must match an id in the linked content,
 * such as a heading. Keep the routes in step with app/.
 * Remote links are fetched with a GET request, whose body is never read.
 *
 * Usage: node scripts/check-links.mjs [filter]
 *   filter  only check links whose URL or source file contains this text
 *
 * Run scripts/list-links.mjs first: it lists the links and builds the content
 * collections this script reads (`pnpm links:check` does both).
 * Saves the report to data/checks/broken.links.txt, unless a filter is given.
 * Exits with 1 when a link is broken.
 */
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { createElement } from "react";

import { collections, getHeadingId, loadCollection, renderContent, root } from "./content.mjs";

const appDir = path.join(root, "app");
const publicDir = path.join(root, "public");
const inputFile = path.join(root, "data", "checks", "links.txt");
const reportFile = path.join(root, "data", "checks", "broken.links.txt");
const filter = process.argv[2];

const TIMEOUT_MS = 20_000;
const CONCURRENCY = 12;
const PER_HOST = 2;
const USER_AGENT = "Mozilla/5.0 (compatible; link-check/1.0)";
/** Statuses sites send automated requests they refuse; the link may well work in a browser. */
const REFUSED = new Set([401, 403, 429, 999]);
/** Old routes that still work, keyed by their prefix, and the routes to link to instead. */
const ALIASES = [
  ["/course/", "/courses/"],
  ["/scribble/", "/scribbles/"],
];

/** Reads data/checks/links.txt into a map of URL → source files that use it. */
async function readLinks() {
  const sourcesByUrl = new Map();
  let source = "";
  for (const raw of (await readFile(inputFile, "utf8")).split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      if (line.endsWith(".md")) source = line.slice(1).trim();
      continue;
    }
    if (!sourcesByUrl.has(line)) sourcesByUrl.set(line, []);
    sourcesByUrl.get(line).push(source);
  }
  return sourcesByUrl;
}

/** The same slugs as slugify() in lib/utils.ts. */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[',?!]+/gi, "")
    .replace(/[^a-z0-9]+/gi, "-");
}

/** A heading with the id the site gives it. */
function Heading({ node, children }) {
  return createElement(node.tagName, { id: getHeadingId(children) }, children);
}

/** The ids in the rendered content, headings included, that a #fragment can point to. */
function getContentIds(content) {
  const html = renderContent(content, { h2: Heading, h3: Heading, h4: Heading });
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));
}

/** Static routes from app/: folders with a page or route file and no dynamic segment. */
async function getStaticRoutes() {
  const files = await readdir(appDir, { recursive: true });
  const routes = files
    .filter((file) => /(^|\/)(page\.tsx|route\.ts)$/.test(file) && !file.includes("["))
    .map((file) => `/${path.dirname(file).split(path.sep).join("/")}`.replace(/\/\.$/, "/"));
  return [...routes, "/sitemap.xml"];
}

/**
 * Every page of the site, mapped to the ids a #fragment can point to on it,
 * or to null when the ids are not known, as for pages that are not content.
 */
async function getPages() {
  const pages = new Map();
  for (const route of await getStaticRoutes()) pages.set(route, null);

  const tags = new Set();
  for (const { file } of collections) {
    for (const doc of await loadCollection(file)) {
      pages.set(doc.slug, getContentIds(doc.content));
      for (const tag of doc.tags ?? []) tags.add(tag);
      // The blog and scribbles list the posts of each year at /blog/<year>.
      if (doc.type === "article" || doc.type === "scribble") {
        const section = doc.slug.split("/")[1];
        pages.set(`/${section}/${new Date(doc.date).getFullYear()}`, null);
      }
    }
  }
  for (const tag of tags) pages.set(`/tag/${slugify(tag)}`, null);
  return pages;
}

let publicFiles;
/** Files in public/ with the same name as the given path. */
async function findFilesByName(pathname) {
  publicFiles ??= readdir(publicDir, { recursive: true });
  const name = path.basename(pathname);
  return (await publicFiles)
    .filter((file) => path.basename(file) === name)
    .map((file) => `/${file.split(path.sep).join("/")}`);
}

/** The text without case, dashes or punctuation, to match slugs and ids that differ only in those. */
function squash(text) {
  return text.toLowerCase().replace(/[^a-z0-9/]+/g, "");
}

/** Pages with the same last segment or a near-identical path, to suggest where a missing page went. */
function findSimilarPages(pages, pathname) {
  const name = pathname.split("/").pop();
  return [...pages.keys()].filter(
    (page) => (name && page.endsWith(`/${name}`)) || squash(page) === squash(pathname),
  );
}

async function isPublicFile(pathname) {
  const file = path.join(publicDir, pathname);
  if (!file.startsWith(publicDir + path.sep)) return false;
  return (await stat(file).catch(() => null))?.isFile() ?? false;
}

async function checkLocal(url, pages) {
  const { pathname: rawPath, hash } = new URL(url, "http://localhost");
  let pathname = decodeURIComponent(rawPath);
  // Next.js redirects a trailing slash away.
  if (pathname.length > 1) pathname = pathname.replace(/\/+$/, "");

  const issues = [];
  for (const [from, to] of ALIASES) {
    if (pathname.startsWith(from)) {
      pathname = pathname.replace(from, to);
      issues.push(["warning", `old address: link to ${pathname} instead`]);
    }
  }

  if (pages.has(pathname)) {
    const ids = pages.get(pathname);
    const id = decodeURIComponent(hash.slice(1));
    if (id && ids && !ids.has(id)) {
      const similar = [...ids].find((other) => squash(other) === squash(id));
      const hint = similar ? `; did you mean #${similar}?` : "";
      issues.push(["warning", `the page loads, but has no #${id} on it${hint}`]);
    }
    return issues;
  }
  if (await isPublicFile(pathname)) return issues;

  issues.push(["broken", `no page or file at ${pathname}`]);
  const matches = [...findSimilarPages(pages, pathname), ...(await findFilesByName(pathname))];
  for (const match of new Set(matches)) {
    if (match !== pathname) issues.push(["broken", `did you mean ${match}?`]);
  }
  return issues;
}

/** A short reason for a failed request, such as "timed out" or "ENOTFOUND". */
function describeError(error) {
  if (error.name === "TimeoutError") return "timed out";
  const code = error.cause?.code;
  if (code === "ENOTFOUND") return "the domain does not exist (ENOTFOUND)";
  return code ?? error.cause?.message ?? error.message;
}

const hostSlots = new Map();
/** Runs the task once fewer than PER_HOST requests to the host are running. */
async function withHostLimit(host, task) {
  if (!hostSlots.has(host)) hostSlots.set(host, { active: 0, queue: [] });
  const slot = hostSlots.get(host);
  if (slot.active < PER_HOST) slot.active += 1;
  else await new Promise((resolve) => slot.queue.push(resolve));
  try {
    return await task();
  } finally {
    // Hand the slot straight to the next waiting request, or free it.
    const next = slot.queue.shift();
    if (next) next();
    else slot.active -= 1;
  }
}

/** GETs the URL and discards the body. */
async function request(url) {
  const response = await withHostLimit(new URL(url).host, () =>
    fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": USER_AGENT, accept: "text/html,*/*;q=0.8" },
    }),
  );
  await response.body?.cancel();
  return response;
}

async function requestWithRetry(url) {
  try {
    const response = await request(url);
    if (response.status !== 429 && response.status < 500) return response;
    console.log(`  retrying ${url} (HTTP ${response.status})`);
  } catch (error) {
    // Network errors and timeouts get one more try.
    console.log(`  retrying ${url} (${describeError(error)})`);
  }
  await new Promise((resolve) => setTimeout(resolve, 2000));
  return request(url);
}

/** A link that redirects to the site's home page usually points to a page that is gone. */
function redirectsHome(from, to) {
  return from.pathname !== "/" && to.pathname === "/" && !to.search;
}

const responses = new Map();
async function checkRemote(url) {
  // The fragment is not sent, so links to parts of one page share a request.
  const target = url.split("#")[0];
  if (!responses.has(target)) responses.set(target, requestWithRetry(target));

  let response;
  try {
    response = await responses.get(target);
  } catch (error) {
    return [["broken", `request failed: ${describeError(error)}`]];
  }

  const status = `HTTP ${response.status} ${response.statusText}`.trim();
  if (REFUSED.has(response.status)) {
    return [["unverified", `the site refused the check (${status})`]];
  }
  if (!response.ok) return [["broken", status]];
  if (response.redirected && redirectsHome(new URL(target), new URL(response.url))) {
    return [["warning", `redirects to the home page ${response.url}: the page may be gone`]];
  }
  return [];
}

function isLocal(url) {
  return url.startsWith("/") && !url.startsWith("//");
}

async function check(url, pages) {
  if (isLocal(url)) return checkLocal(url, pages);
  if (/^https?:\/\/[^/]/.test(url)) return checkRemote(url);
  return [["broken", "not a URL a browser can open"]];
}

/** Orders the URLs one host at a time, round robin, so requests spread across hosts. */
function interleaveByHost(urls) {
  const byHost = new Map();
  for (const url of urls) {
    const host = isLocal(url) ? "" : (url.match(/^[a-z]+:\/\/([^/?#]+)/i)?.[1] ?? url);
    if (!byHost.has(host)) byHost.set(host, []);
    byHost.get(host).push(url);
  }
  const queues = [...byHost.values()];
  const ordered = [];
  for (let i = 0; ordered.length < urls.length; i += 1) {
    for (const queue of queues) if (i < queue.length) ordered.push(queue[i]);
  }
  return ordered;
}

/** Runs the task for every item, at most `limit` at a time. */
async function mapWithLimit(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const sourcesByUrl = await readLinks();
const urls = interleaveByHost(
  [...sourcesByUrl.keys()].filter(
    (url) =>
      !filter || url.includes(filter) || sourcesByUrl.get(url).some((s) => s.includes(filter)),
  ),
);
// Most severe first: each link is reported once, under its worst issue.
const sections = [
  ["broken", "Broken: these links do not work"],
  ["unverified", "Unverified: these sites refused the check, so open them in a browser"],
  ["warning", "Warnings: these work, but should be fixed"],
];
const levels = sections.map(([level]) => level);
const worst = (issues) => levels.find((level) => issues.some(([l]) => l === level));

console.log("Finding the pages of the site…");
const pages = await getPages();
const local = urls.filter(isLocal).length;
console.log(
  `Checking ${urls.length} links (${local} local, ${urls.length - local} remote), ` +
    `${CONCURRENCY} at a time${filter ? `, matching "${filter}"` : ""}…`,
);

const started = Date.now();
const width = String(urls.length).length;
let done = 0;
const results = await mapWithLimit(urls, CONCURRENCY, async (url) => {
  const issues = await check(url, pages).catch((error) => [
    ["broken", `check failed: ${error.message}`],
  ]);
  done += 1;
  const status = (worst(issues) ?? "ok").padEnd(10);
  console.log(`  [${String(done).padStart(width)}/${urls.length}] ${status} ${url}`);
  return { url, issues };
});
results.sort((a, b) => a.url.localeCompare(b.url));

const report = [];
const counts = {};
for (const [level, heading] of sections) {
  const matches = results.filter(({ issues }) => worst(issues) === level);
  counts[level] = matches.length;
  if (!matches.length) continue;
  report.push("", `${heading} (${matches.length})`, "");
  for (const { url, issues } of matches) {
    report.push(`  ${url}`);
    for (const [, message] of issues) report.push(`    ${message}`);
    for (const source of sourcesByUrl.get(url)) report.push(`    used in ${source}`);
  }
}

const seconds = ((Date.now() - started) / 1000).toFixed(1);
const summary =
  `Checked ${urls.length} links (${local} local, ${urls.length - local} remote): ` +
  `${counts.broken} broken, ${counts.unverified} unverified, ${counts.warning} with warnings.`;
console.log([...report, "", `${summary} Took ${seconds}s.`].join("\n"));

// A filtered run checks only some links, so it leaves the full report in place.
if (filter) {
  console.log(
    "Not saved to data/checks/broken.links.txt: only a filtered set of links was checked.",
  );
} else {
  const header = [
    `# Link check report from ${new Date().toISOString()}.`,
    "# Generated by `pnpm links:check`; links are listed in data/checks/links.txt.",
    "",
    summary,
  ];
  await writeFile(reportFile, `${[...header, ...report].join("\n")}\n`);
  console.log("Saved the report to data/checks/broken.links.txt.");
}
if (counts.broken) process.exitCode = 1;
