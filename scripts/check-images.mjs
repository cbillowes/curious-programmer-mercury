/**
 * Checks every image listed in data/checks/images.txt (written by scripts/list-images.mjs):
 * that it loads, and that it is really an image and not something else, such as an
 * error page or a file with markup or scripts hidden in it.
 *
 * Local paths are read from public/; remote URLs are fetched with a GET request.
 * Downloads are kept in memory and never written to disk.
 *
 * Usage: node scripts/check-images.mjs [filter]
 *   filter  only check images whose URL or source file contains this text
 *
 * Saves the report to data/checks/broken.images.txt, unless a filter is given.
 * Exits with 1 when an image is broken or suspicious.
 */
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const publicDir = path.join(root, "public");
const inputFile = path.join(root, "data", "checks", "images.txt");
const reportFile = path.join(root, "data", "checks", "broken.images.txt");
const filter = process.argv[2];

const MAX_BYTES = 20 * 1024 * 1024;
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 8;
const USER_AGENT = "image-check/1.0";

/** Markup that has no business inside an image file. */
const MARKUP_IN_RASTER = /<script[\s>]|<\?php|<html[\s>]|<iframe[\s>]/i;
/** SVG features that can run scripts or pull in other content. */
const ACTIVE_SVG_CONTENT = [
  [/<script[\s>]/i, "a <script> element"],
  [/\son[a-z]+\s*=/i, "an event handler attribute"],
  [/javascript:/i, "a javascript: URL"],
  [/<foreignObject[\s>]/i, "a <foreignObject> element"],
  [/<(iframe|embed|object)[\s>]/i, "embedded content"],
];

/** Reads data/checks/images.txt into a map of URL → source files that use it. */
async function readImages() {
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

/** Identifies the image format from the file's leading bytes; null when it is not one. */
function sniff(bytes) {
  const has = (text, offset = 0) =>
    bytes.length >= offset + text.length &&
    bytes.toString("latin1", offset, offset + text.length) === text;

  if (has("\xff\xd8\xff")) return "jpeg";
  if (has("\x89PNG\r\n\x1a\n")) return "png";
  if (has("GIF87a") || has("GIF89a")) return "gif";
  if (has("RIFF") && has("WEBP", 8)) return "webp";
  if (has("ftyp", 4) && ["avif", "avis"].includes(bytes.toString("latin1", 8, 12))) return "avif";

  const head = bytes.toString("utf8", 0, 4096);
  if (/<svg[\s>]/i.test(head) && !/<html[\s>]/i.test(head)) return "svg";
  return null;
}

/** Describes what came back instead of an image. */
function describeNonImage(bytes, contentType) {
  const head = bytes.toString("utf8", 0, 512).trimStart().toLowerCase();
  if (head.startsWith("<!doctype html") || head.startsWith("<html")) return "an HTML page";
  if (!bytes.length) return "an empty response";
  return contentType ? `content of type ${contentType}` : "an unrecognised format";
}

/** Checks that the bytes are a genuine, decodable image with nothing hidden in it. */
async function inspect(bytes, contentType) {
  const issues = [];
  const format = sniff(bytes);

  if (!format) {
    issues.push(["broken", `not an image: got ${describeNonImage(bytes, contentType)}`]);
    return issues;
  }
  if (contentType !== undefined && !contentType.startsWith("image/")) {
    issues.push(["warning", `a ${format} image served as ${contentType || "no content type"}`]);
  }

  if (format === "svg") {
    const text = bytes.toString("utf8");
    for (const [pattern, label] of ACTIVE_SVG_CONTENT) {
      if (pattern.test(text)) issues.push(["suspicious", `SVG contains ${label}`]);
    }
    return issues;
  }

  if (MARKUP_IN_RASTER.test(bytes.toString("latin1"))) {
    issues.push(["suspicious", `${format} file contains HTML, script or PHP markup`]);
  }
  try {
    await sharp(bytes, { failOn: "error" }).stats();
  } catch (error) {
    issues.push(["broken", `corrupt ${format} image: ${error.message.split("\n")[0]}`]);
  }
  return issues;
}

let publicFiles;
/** Files in public/ with the same name as the given path, to suggest where a missing image went. */
async function findByName(pathname) {
  publicFiles ??= readdir(publicDir, { recursive: true });
  const name = path.basename(pathname);
  return (await publicFiles).filter((file) => path.basename(file) === name);
}

async function checkLocal(url) {
  const pathname = decodeURIComponent(new URL(url, "http://localhost").pathname);
  const file = path.join(publicDir, pathname);
  const relative = path.relative(root, file);
  if (!file.startsWith(publicDir + path.sep)) {
    return [["broken", "path points outside public/"]];
  }

  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) {
    const issues = [["broken", `missing: no file at ${relative}`]];
    for (const match of await findByName(pathname)) {
      issues.push([
        "broken",
        `a file with this name is at public/${match.split(path.sep).join("/")}`,
      ]);
    }
    return issues;
  }
  if (info.size > MAX_BYTES) {
    return [["warning", `larger than ${MAX_BYTES / 1024 / 1024} MB; not inspected`]];
  }
  return inspect(await readFile(file));
}

/** GETs the URL, reading at most MAX_BYTES of the body. */
async function download(url) {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { "user-agent": USER_AGENT, accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
  });
  const chunks = [];
  let size = 0;
  let tooLarge = false;
  if (response.body) {
    for await (const chunk of response.body) {
      size += chunk.length;
      if (size > MAX_BYTES) {
        tooLarge = true;
        break;
      }
      chunks.push(chunk);
    }
  }
  return { response, bytes: Buffer.concat(chunks), tooLarge };
}

/** A short reason for a failed request, such as "timed out" or "ECONNREFUSED". */
function describeError(error) {
  return error.name === "TimeoutError" ? "timed out" : (error.cause?.code ?? error.message);
}

async function downloadWithRetry(url) {
  try {
    const result = await download(url);
    const { status } = result.response;
    if (status !== 429 && status < 500) return result;
    console.log(`  retrying ${url} (HTTP ${status})`);
  } catch (error) {
    // Network errors and timeouts get one more try.
    console.log(`  retrying ${url} (${describeError(error)})`);
  }
  await new Promise((resolve) => setTimeout(resolve, 2000));
  return download(url);
}

async function checkRemote(url) {
  const issues = [];
  let target = url;
  if (url.startsWith("http://")) {
    // Browsers upgrade http:// images on an https:// page, so check what they would load.
    target = url.replace("http://", "https://");
    issues.push(["warning", `insecure URL: browsers load ${target} instead`]);
  }

  let result;
  try {
    result = await downloadWithRetry(target);
  } catch (error) {
    return [...issues, ["broken", `request failed: ${describeError(error)}`]];
  }

  const { response, bytes, tooLarge } = result;
  if (response.status !== 200) {
    return [...issues, ["broken", `HTTP ${response.status} ${response.statusText}`.trim()]];
  }
  if (tooLarge) {
    return [...issues, ["warning", `larger than ${MAX_BYTES / 1024 / 1024} MB; not inspected`]];
  }
  return [...issues, ...(await inspect(bytes, response.headers.get("content-type") ?? ""))];
}

function isLocal(url) {
  return url.startsWith("/") && !url.startsWith("//");
}

async function check(url) {
  if (isLocal(url)) return checkLocal(url);
  if (/^https?:\/\//.test(url)) return checkRemote(url);
  return [["broken", "unsupported URL"]];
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

const sourcesByUrl = await readImages();
const urls = [...sourcesByUrl.keys()].filter(
  (url) => !filter || url.includes(filter) || sourcesByUrl.get(url).some((s) => s.includes(filter)),
);
// Most severe first: each image is reported once, under its worst issue.
const sections = [
  ["broken", "Broken: these images do not load"],
  ["suspicious", "Suspicious: review these before keeping them"],
  ["warning", "Warnings: these load, but should be fixed"],
];
const levels = sections.map(([level]) => level);
const worst = (issues) => levels.find((level) => issues.some(([l]) => l === level));

const local = urls.filter(isLocal).length;
console.log(
  `Checking ${urls.length} images (${local} local, ${urls.length - local} remote), ` +
    `${CONCURRENCY} at a time${filter ? `, matching "${filter}"` : ""}…`,
);

const started = Date.now();
const width = String(urls.length).length;
let done = 0;
const results = await mapWithLimit(urls, CONCURRENCY, async (url) => {
  const issues = await check(url).catch((error) => [["broken", `check failed: ${error.message}`]]);
  done += 1;
  const status = (worst(issues) ?? "ok").padEnd(10);
  console.log(`  [${String(done).padStart(width)}/${urls.length}] ${status} ${url}`);
  return { url, issues };
});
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
  `Checked ${urls.length} images (${local} local, ${urls.length - local} remote): ` +
  `${counts.broken} broken, ${counts.suspicious} suspicious, ${counts.warning} with warnings.`;
console.log([...report, "", `${summary} Took ${seconds}s.`].join("\n"));

// A filtered run checks only some images, so it leaves the full report in place.
if (filter) {
  console.log(
    "Not saved to data/checks/broken.images.txt: only a filtered set of images was checked.",
  );
} else {
  const header = [
    `# Image check report from ${new Date().toISOString()}.`,
    "# Generated by `pnpm images:check`; images are listed in data/checks/images.txt.",
    "",
    summary,
  ];
  await writeFile(reportFile, `${[...header, ...report].join("\n")}\n`);
  console.log("Saved the report to data/checks/broken.images.txt.");
}
if (counts.broken || counts.suspicious) process.exitCode = 1;
