---
name: check-dependencies
description: Check for outdated dependencies, update without asking those whose update has been out for at least 10 days and passes the security checks, and ask before anything newer or any major jump. Always pins exact versions and reports every update made. Use before starting work on a new feature or bug fix, or when asked to check or update dependencies.
---

# Check dependencies

1. **Sort what's outdated.** From the repo root run `node .claude/skills/check-dependencies/release-age.mjs`. It reads
   the npm registry for every dependency in `package.json` (aliases like `npm:typescript@7.0.2` are checked against
   the package they point at) and prints three lists. Stable versions only; deprecated ones are skipped.
   - `auto`: the newest version in the same major line (same minor below 1.0.0) released **at least 10 days ago**.
     These can be updated without asking (step 2).
   - `waiting`: a newer version in the same line that's under 10 days old. Don't update it without the go-ahead.
   - `major`: a new major version (or a minor step below 1.0.0). Never update it without the go-ahead.

   Use the script rather than `pnpm outdated`: pnpm hides versions under a day old and doesn't say when each came out.

2. **Update the `auto` list without asking**, skipping anything in the rules (step 5):
   1. Run `pnpm audit --json` first and keep the result, so new advisories can be told apart from ones already there.
   2. Install every target at its exact version: `pnpm add name@1.2.3` (`-D` for dev dependencies), or
      `pnpm add -D name@npm:source@1.2.3` for an alias.
   3. Security checks: run `pnpm audit` again. An updated package mustn't have any advisory against its new version,
      and nothing it pulls in may bring an advisory that wasn't there before. If one does, go back to the version it
      had and report why.
   4. Run `pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`. If something fails because of an
      update, fix it if the fix is small and clear. If not, put that package back to the version it had, run the
      checks again and report it.
3. **Updates in `waiting` or `major` need the go-ahead.** Update only the packages that get one, pinned the same way and
   checked the same way.
4. **Always say what changed.** Even when nothing needed asking, end with a table of every update made: package, from,
   to, release date and whether it went in without asking or with the go-ahead. List what's in `waiting` (with the day
   it turns 10 days old) and `major` too, and call out major jumps. If nothing changed, say so in one line.
5. **Rules:**
   - Never take eslint past version 9.
   - Update `next` and `eslint-config-next` together, to the same version, and only when both qualify.
   - Pin exact versions, never `^` or `~`. `saveExact` in `pnpm-workspace.yaml` does this for `pnpm add`; check
     `package.json` afterwards and fix any that slipped through.
   - Dependency updates stay out of the changelog. Commit only when asked.
