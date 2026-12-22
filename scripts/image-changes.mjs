import { execFileSync } from "child_process";
import crypto from "crypto";
import fs from "fs";
import path from "path";

/*
 * Tells a newly dropped image apart from the files the image scripts made from
 * it, so that a replaced image overwrites everything made from the old one.
 *
 * An image is new when git sees it as added or changed, and the script has not
 * seen that content before. Git keeps a fresh clone from counting every image
 * as new; the record of seen content keeps a script from mistaking its own
 * output for a new image. Each script keeps its own record, because one
 * script's output is another one's input.
 */

const ROOT = fs.realpathSync(git(["rev-parse", "--show-toplevel"])?.trim() || process.cwd());
const RECORD = path.join(ROOT, "node_modules/.cache/images/seen.json");
const NEXT_IMAGE_CACHES = [".next/cache/images", ".next/dev/cache/images"];

function git(args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

/** Files under public/ that git sees as added or changed, relative to the repo root. */
function changedFiles() {
  const output = git([
    "-C",
    ROOT,
    "status",
    "--porcelain",
    "-z",
    "--untracked-files=all",
    "--",
    "public",
  ]);
  const files = new Set();
  const entries = (output ?? "").split("\0");
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry) continue;
    const status = entry.slice(0, 2);
    files.add(entry.slice(3));
    // A rename or copy is followed by the path it came from.
    if (status.includes("R") || status.includes("C")) i++;
  }
  return files;
}

function toKey(file) {
  return path.relative(ROOT, fs.realpathSync(file));
}

function hash(file) {
  return crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex");
}

function load() {
  try {
    return JSON.parse(fs.readFileSync(RECORD, "utf8"));
  } catch {
    return {};
  }
}

/**
 * The image changes one script tracks.
 * @param {string} name The script's own name for its record.
 */
export function imageChanges(name) {
  const changed = changedFiles();
  const seen = load()[name] ?? {};

  return {
    /** Whether the file is an image dropped in since this script last ran. */
    isNew(file) {
      if (!fs.existsSync(file)) return false;
      const key = toKey(file);
      return changed.has(key) && seen[key] !== hash(file);
    },

    /** Records the files' current content, so they no longer count as new. */
    markSeen(files) {
      const updates = {};
      for (const file of files) {
        if (fs.existsSync(file)) updates[toKey(file)] = hash(file);
      }
      Object.assign(seen, updates);

      // Merged into the record as it is now, as the watcher may run alongside a
      // manual run, and written whole so neither reads it half-written.
      const record = load();
      record[name] = { ...record[name], ...updates };
      for (const key of Object.keys(record[name])) {
        if (!fs.existsSync(path.join(ROOT, key))) delete record[name][key];
      }
      const temporary = `${RECORD}.${process.pid}`;
      fs.mkdirSync(path.dirname(RECORD), { recursive: true });
      fs.writeFileSync(temporary, JSON.stringify(record, null, 2));
      fs.renameSync(temporary, RECORD);
    },
  };
}

const LOCK = path.join(path.dirname(RECORD), "lock");

function isRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}

/**
 * Waits for any other image script to finish, then holds the images until this
 * one exits. The watcher would otherwise take a half-made set of copies, from a
 * manual run alongside it, for a new image.
 */
export async function lockImages() {
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  let waiting = false;
  for (;;) {
    try {
      fs.writeFileSync(LOCK, String(process.pid), { flag: "wx" });
      process.on("exit", () => fs.rmSync(LOCK, { force: true }));
      for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));
      return;
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
    }
    let holder;
    try {
      holder = Number(fs.readFileSync(LOCK, "utf8")) || null;
    } catch {
      continue; // Let go of just now.
    }
    // The holder was killed before it could let go. (No pid yet: it is still writing it.)
    if (holder && !isRunning(holder)) {
      fs.rmSync(LOCK, { force: true });
      continue;
    }
    if (!waiting) console.log(`⏳ Waiting for another image script (pid ${holder}) to finish...`);
    waiting = true;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

/** Removes Next.js's optimized copies, which would otherwise show a replaced image for hours. */
export function clearNextImageCache() {
  for (const dir of NEXT_IMAGE_CACHES) {
    fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true });
  }
  console.log("🧹 Cleared the Next.js image cache so replaced images show.");
}

// Formats from most to least original: copies are usually made in the formats further down.
const ORIGINALITY = [".png", ".gif", ".jpeg", ".webp", ".jpg"];

/**
 * The file to make the others from: the most original format, then the newest.
 * Not simply the newest, as the copies made from an image are newer than it is.
 */
export function mostOriginal(files) {
  const rank = (file) => {
    const index = ORIGINALITY.indexOf(path.extname(file).toLowerCase());
    return index === -1 ? ORIGINALITY.length : index;
  };
  return [...files].sort(
    (a, b) => rank(a) - rank(b) || fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs,
  )[0];
}
