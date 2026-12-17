// Sorts each dependency in package.json by whether it can be updated without asking.
// Usage: node .claude/skills/check-dependencies/release-age.mjs [minimum days, default 10]
// Prints JSON: { auto, waiting, major } — see SKILL.md for what each means.
import { readFileSync } from "node:fs";

const minDays = Number(process.argv[2] ?? 10);
const cutoff = Date.now() - minDays * 24 * 60 * 60 * 1000;
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

const parse = (v) => (/^\d+\.\d+\.\d+$/.test(v) ? v.split(".").map(Number) : null);
const newer = (a, b) => {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
};

// Below 1.0.0 a minor step can break things, so it counts as a major one.
const sameLine = (a, b) => a[0] === b[0] && (a[0] !== 0 || a[1] === b[1]);

const out = { auto: [], waiting: [], major: [] };

for (const section of ["dependencies", "devDependencies", "optionalDependencies"]) {
  for (const [name, spec] of Object.entries(pkg[section] ?? {})) {
    // An alias such as npm:typescript@7.0.2 is checked against the package it points at.
    const alias = spec.match(/^npm:(.+)@(\d+\.\d+\.\d+)$/);
    const source = alias ? alias[1] : name;
    const current = parse(alias ? alias[2] : spec);
    if (!current) continue;

    const res = await fetch(`https://registry.npmjs.org/${source.replace("/", "%2F")}`);
    if (!res.ok) {
      console.error(`${source}: registry answered ${res.status}`);
      continue;
    }
    const meta = await res.json();
    const stable = Object.keys(meta.versions)
      .map((v) => ({
        v,
        p: parse(v),
        at: Date.parse(meta.time[v]),
        deprecated: meta.versions[v].deprecated,
      }))
      .filter((x) => x.p && !x.deprecated && newer(x.p, current));
    if (!stable.length) continue;

    const sameMajor = stable.filter((x) => sameLine(x.p, current));
    const ripe = sameMajor.filter((x) => x.at <= cutoff);
    const best = (list) => list.reduce((a, b) => (newer(b.p, a.p) ? b : a));
    const row = (x) => ({
      name,
      section,
      alias: alias ? source : undefined,
      current: current.join("."),
      target: x.v,
      released: new Date(x.at).toISOString().slice(0, 10),
      days: Math.floor((Date.now() - x.at) / 86400000),
    });

    if (ripe.length) out.auto.push(row(best(ripe)));
    if (sameMajor.length && (!ripe.length || best(sameMajor) !== best(ripe)))
      out.waiting.push(row(best(sameMajor)));
    const majors = stable.filter((x) => !sameLine(x.p, current));
    if (majors.length) out.major.push(row(best(majors)));
  }
}

console.log(JSON.stringify(out, null, 2));
