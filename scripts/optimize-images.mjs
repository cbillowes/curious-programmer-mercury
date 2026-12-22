import fs from "fs";
import path from "path";
import sharp from "sharp";

import { clearNextImageCache, imageChanges, lockImages, mostOriginal } from "./image-changes.mjs";

/*
 * Makes a .webp and a .jpg of every image. Images that share a name are copies
 * of one picture: when a new one is dropped in, it replaces all the others, and
 * is itself scaled down and compressed the same way. GIFs are the exception:
 * they are read to make copies, but never compressed or replaced.
 *
 * Usage: node scripts/optimize-images.mjs <file or folder> [quality] [--all]
 * With --all, every image is also compressed again, and rewritten where that
 * makes it noticeably smaller or it is too wide.
 */

const [fromPath, qualityArg] = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const quality = parseInt(qualityArg) || 80;
const recompressAll = process.argv.includes("--all");
// Hero images are made at 2560×1300; anything wider is scaled down to this.
const MAX_WIDTH = 2560;
// An image is only rewritten from itself when that saves at least this much,
// as each lossy pass loses a little more of the picture.
const MIN_SAVING = 0.1;
const REQUIRED = [".webp", ".jpg"];
// GIFs are never written, neither compressed nor replaced by a copy: writing
// one can drop its animation. They are only read, to make their copies.
const NEVER_WRITTEN = new Set([".gif"]);

// Formats that hold one frame take only the first frame of an animation.
const firstFrame = (options) => ({ ...options, animated: false });
const ENCODERS = {
  ".webp": (input, options) => sharp(input, options).webp({ quality }),
  ".jpg": (input, options) => sharp(input, firstFrame(options)).jpeg({ quality, mozjpeg: true }),
  ".jpeg": (input, options) => sharp(input, firstFrame(options)).jpeg({ quality, mozjpeg: true }),
  // A palette of up to 256 colours: a quarter of the size, and no more visible
  // loss than a .webp or .jpg at the same quality.
  ".png": (input, options) => sharp(input, firstFrame(options)).png({ palette: true, quality }),
};

await lockImages();
const changes = imageChanges("optimize");
let replaced = false;

function extension(file) {
  return path.extname(file).toLowerCase();
}

function isImage(file) {
  return extension(file) in ENCODERS || NEVER_WRITTEN.has(extension(file));
}

function isWritable(file) {
  return !NEVER_WRITTEN.has(extension(file));
}

function pickSource(files) {
  const added = files.filter((file) => changes.isNew(file));
  return added.length > 0
    ? { source: mostOriginal(added), isReplacement: true }
    : { source: mostOriginal(files), isReplacement: false };
}

/**
 * The picture in a file, upright and scaled down to MAX_WIDTH. It is kept
 * uncompressed, so each file made from it is compressed only once.
 */
async function decode(file) {
  const image = sharp(file, { animated: true }).autoOrient();
  const { width, pages = 1 } = await image.metadata();
  const pipeline = width > MAX_WIDTH ? image.resize(MAX_WIDTH) : image;

  if (pages > 1) {
    const input = await pipeline.webp({ lossless: true }).toBuffer();
    return { input, options: { animated: true } };
  }
  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  return {
    input: data,
    options: { raw: { width: info.width, height: info.height, channels: info.channels } },
  };
}

async function isTooWide(file) {
  return (await sharp(file).metadata()).width > MAX_WIDTH;
}

/**
 * Writes the image in the file's format, and says why, or returns null when
 * the file is better left as it is.
 * Uses toBuffer() → writeFileSync to avoid sharp's internal atomic rename,
 * which hits EPERM on some existing files on macOS.
 */
async function write(file, picture, { overwrite }) {
  const output = await ENCODERS[extension(file)](picture.input, picture.options).toBuffer();
  const exists = fs.existsSync(file);

  let action = "Created";
  if (exists && overwrite) {
    action = "Replaced";
  } else if (exists) {
    const smaller = output.length <= fs.statSync(file).size * (1 - MIN_SAVING);
    if (!smaller && !(await isTooWide(file))) return null;
    action = "Compressed";
  }

  const before = exists ? fs.statSync(file).size : 0;
  fs.writeFileSync(file, output);
  replaced ||= exists;
  const sizes = exists ? `${kb(before)} → ${kb(output.length)}` : kb(output.length);
  console.log(`🖼️  ${action}: ${file} (${sizes})`);
  return file;
}

function kb(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}

async function processGroup(stem, files) {
  const { source, isReplacement } = pickSource(files);
  // Compared without case, as macOS treats photo.JPG and photo.jpg as one file.
  const sameFile = (a, b) => a.toLowerCase() === b.toLowerCase();
  const missing = REQUIRED.map((ext) => `${stem}${ext}`).filter(
    (file) => !files.some((existing) => sameFile(existing, file)),
  );
  // Copies are made when missing, replaced along with the picture, and with
  // --all compressed again.
  const copies = (isReplacement || recompressAll ? [...files, ...missing] : missing).filter(
    (file) => !sameFile(file, source) && isWritable(file),
  );
  const compressSource = (isReplacement || recompressAll) && isWritable(source);

  if (copies.length === 0 && !compressSource) return;

  try {
    const picture = await decode(source);
    const written = [];
    for (const copy of copies) {
      written.push(await write(copy, picture, { overwrite: isReplacement }));
    }
    if (compressSource) {
      written.push(await write(source, picture, { overwrite: false }));
    }
    changes.markSeen([source, ...copies]);

    const made = written.filter(Boolean);
    if (made.length > 0) console.log(`✅ ${source} → ${made.map(extension).join(" + ")}`);
  } catch (err) {
    console.error(`❌ Failed: ${source}: ${err.message}`);
  }
}

function collectFiles(dir) {
  const results = [];
  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (isImage(file)) {
      results.push(fullPath);
    }
  }
  return results;
}

function stemOf(file) {
  return file.slice(0, -path.extname(file).length);
}

function groupByStem(files) {
  const groups = new Map();
  for (const file of files) {
    const stem = stemOf(file);
    groups.set(stem, [...(groups.get(stem) ?? []), file]);
  }
  return groups;
}

// Given one image, its copies are processed with it.
const files = fs.statSync(fromPath).isDirectory()
  ? collectFiles(fromPath)
  : fs
      .readdirSync(path.dirname(fromPath))
      .map((file) => path.join(path.dirname(fromPath), file))
      .filter((file) => stemOf(file) === stemOf(fromPath) && isImage(file));

console.log(
  `🧪 Processing ${files.length} image(s) from ${fromPath} (quality: ${quality}${recompressAll ? ", compressing all" : ""})...`,
);

for (const [stem, group] of groupByStem(files)) {
  await processGroup(stem, group);
}

if (replaced) clearNextImageCache();

console.log("✅ Done.");
