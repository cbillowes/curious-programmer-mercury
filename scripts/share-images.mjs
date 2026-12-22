import fs from "fs";
import path from "path";
import sharp from "sharp";

import { clearNextImageCache, imageChanges, lockImages, mostOriginal } from "./image-changes.mjs";

/*
 * Makes a 400×400 .jpg of every hero image for social sharing. When a new hero
 * is dropped in, it replaces the share image made from the old one.
 */

const fromPath = process.argv[2];
const toPath = process.argv[3];
const SUPPORTED = new Set([".webp", ".gif", ".png", ".jpg", ".jpeg"]);

await lockImages();
const changes = imageChanges("share");
let replaced = false;

console.log(`🧪 Processing images for social sharing from: ${fromPath} to ${toPath}...`);

async function processHero(name, files) {
  const output = path.join(toPath, `${name}.jpg`);
  const added = files.filter((file) => changes.isNew(file));
  const exists = fs.existsSync(output);
  if (exists && added.length === 0) return;

  const source = mostOriginal(added.length > 0 ? added : files);
  try {
    const buffer = await sharp(source)
      .resize(400, 400, { fit: "cover", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    fs.writeFileSync(output, buffer);
    replaced ||= exists;
    console.log(`✅ ${exists ? "Replaced" : "Created"} share image from ${source}: ${output}`);
    changes.markSeen(files);
  } catch (err) {
    console.error(`❌ Conversion failed for ${output}: ${err.message}`);
  }
}

function collectFiles(dir) {
  const results = [];
  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (SUPPORTED.has(path.extname(file).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

/** Hero images by name: photo.png, photo.webp and photo.jpg all make share/photo.jpg. */
function groupByName(files) {
  const groups = new Map();
  for (const file of files) {
    const name = path.basename(file, path.extname(file));
    groups.set(name, [...(groups.get(name) ?? []), file]);
  }
  return groups;
}

if (!fs.existsSync(toPath)) {
  console.log(`🧪 Making directory for ${toPath}...`);
  fs.mkdirSync(toPath, { recursive: true });
}

const files = fs.statSync(fromPath).isDirectory() ? collectFiles(fromPath) : [fromPath];

for (const [name, group] of groupByName(files)) {
  await processHero(name, group);
}

if (replaced) clearNextImageCache();

console.log("✅ Share images script completed.");
