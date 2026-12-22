import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

import { imageChanges, lockImages } from "./image-changes.mjs";

/*
 * Makes a still of every GIF from its first frame (photo.gif → photo-still.png),
 * for the GIF player to show before it plays. When a new GIF is dropped in, it
 * replaces the still made from the old one. Needs the ffmpeg binary.
 */

const fromPath = process.argv[2];
await lockImages();
const changes = imageChanges("stills");

function processGif(gifPath) {
  const stillPath = `${gifPath.slice(0, -path.extname(gifPath).length)}-still.png`;
  const exists = fs.existsSync(stillPath);
  if (exists && !changes.isNew(gifPath)) return;

  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", gifPath, "-vframes", "1", stillPath]);
    console.log(`✅ ${exists ? "Replaced" : "Created"}: ${stillPath}`);
    changes.markSeen([gifPath]);
  } catch (err) {
    console.error(`❌ Failed to make a still of ${gifPath}: ${err.message}`);
  }
}

function collectGifs(dir) {
  const results = [];
  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      results.push(...collectGifs(fullPath));
    } else if (path.extname(file).toLowerCase() === ".gif") {
      results.push(fullPath);
    }
  }
  return results;
}

console.log("🧪 Making stills of GIFs...");

const gifs = fs.statSync(fromPath).isDirectory() ? collectGifs(fromPath) : [fromPath];
gifs.forEach(processGif);

console.log("✅ GIF stills script completed.");
