import fs from "fs";
import path from "path";
import sharp from "sharp";

import { clearNextImageCache, imageChanges, mostOriginal } from "./image-changes.mjs";

/*
 * Makes a .webp and a .jpg of every image. Images that share a name are copies
 * of one picture: when a new one is dropped in, it replaces all the others.
 */

const fromPath = process.argv[2];
const quality = parseInt(process.argv[3]) || 80;
// Hero images are made at 2560×1300; anything wider is scaled down to this.
const MAX_WIDTH = 2560;
const REQUIRED = [".webp", ".jpg"];
const ENCODERS = {
  ".webp": (buffer) => sharp(buffer, { animated: true }).webp({ quality }),
  ".jpg": (buffer) => sharp(buffer).jpeg({ quality }),
  ".jpeg": (buffer) => sharp(buffer).jpeg({ quality }),
  ".png": (buffer) => sharp(buffer).png(),
  ".gif": (buffer) => sharp(buffer, { animated: true }).gif(),
};

const changes = imageChanges("optimize");
let replaced = false;

function extension(file) {
  return path.extname(file).toLowerCase();
}

function pickSource(files) {
  const added = files.filter((file) => changes.isNew(file));
  return added.length > 0
    ? { source: mostOriginal(added), isReplacement: true }
    : { source: mostOriginal(files), isReplacement: false };
}

async function processGroup(stem, files) {
  const { source, isReplacement } = pickSource(files);
  // Compared without case, as macOS treats photo.JPG and photo.jpg as one file.
  const sameFile = (a, b) => a.toLowerCase() === b.toLowerCase();
  const required = REQUIRED.map((ext) => `${stem}${ext}`).filter(
    (file) => !files.some((existing) => sameFile(existing, file)),
  );
  // A replacement overwrites every copy; otherwise only missing copies are made.
  const targets = (isReplacement ? [...files, ...required] : required).filter(
    (file) => !sameFile(file, source),
  );

  if (targets.length === 0) return;

  try {
    const image = sharp(source, { animated: true });
    const { width } = await image.metadata();
    const resized =
      width > MAX_WIDTH ? image.resize(MAX_WIDTH, null, { withoutEnlargement: true }) : image;
    // Read into a buffer first so writing a .jpg doesn't conflict when the source is a .jpg.
    // Use toBuffer() → writeFileSync for output to avoid sharp's internal atomic
    // rename, which hits EPERM on some existing files on macOS.
    const buffer = await resized.toBuffer();

    await Promise.all(
      targets.map(async (target) => {
        const existed = fs.existsSync(target);
        fs.writeFileSync(target, await ENCODERS[extension(target)](buffer).toBuffer());
        replaced ||= existed;
        console.log(`🖼️  ${existed ? "Replaced" : "Created"}: ${target} (quality: ${quality})`);
      }),
    );
    console.log(`✅ ${source} → ${targets.map(extension).join(" + ")}`);
    changes.markSeen([source, ...targets]);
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
    } else if (extension(file) in ENCODERS) {
      results.push(fullPath);
    }
  }
  return results;
}

function groupByStem(files) {
  const groups = new Map();
  for (const file of files) {
    const stem = stemOf(file);
    groups.set(stem, [...(groups.get(stem) ?? []), file]);
  }
  return groups;
}

function stemOf(file) {
  return file.slice(0, -path.extname(file).length);
}

// Given one image, its copies are processed with it.
const files = fs.statSync(fromPath).isDirectory()
  ? collectFiles(fromPath)
  : fs
      .readdirSync(path.dirname(fromPath))
      .map((file) => path.join(path.dirname(fromPath), file))
      .filter((file) => stemOf(file) === stemOf(fromPath) && extension(file) in ENCODERS);

console.log(`🧪 Processing ${files.length} image(s) from ${fromPath}...`);

for (const [stem, group] of groupByStem(files)) {
  await processGroup(stem, group);
}

if (replaced) clearNextImageCache();

console.log("✅ Done.");
