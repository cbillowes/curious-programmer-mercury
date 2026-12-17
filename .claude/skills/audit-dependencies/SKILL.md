---
name: audit-dependencies
description: Check every dependency is pinned to an exact version and run pnpm audit, then deal with what they find. Runs at least daily. Use when a scheduled run asks for it, or when asked to check pinned versions or vulnerabilities.
---

# Audit dependencies

1. Check every dependency in `package.json` is an exact version (`1.2.3`, never `^` or `~`). `saveExact` in
   `pnpm-workspace.yaml` does this for `pnpm add`; fix any that slipped through by pinning the version already in
   `pnpm-lock.yaml`.
2. Run `pnpm audit`, then `pnpm audit --prod` to tell what reaches the running app from what only touches tooling.
3. Deal with each vulnerability:
   - **A direct dependency:** update it to a patched version, pinned exactly. If that's a major version jump, leave it
     for the go-ahead (see the `check-dependencies` skill).
   - **Something a dependency pulls in:** update what pulls it in, or add an override to `pnpm-workspace.yaml` with a
     comment saying why and when to drop it. Don't force a major version on packages that weren't written for it.
   - **No safe fix:** leave it and report it, with what it reaches and what would clear it.
4. If anything changed, run `pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`. Dependency
   updates stay out of the changelog.
5. Report what was found, what was fixed and what's still open, including anything already reported on an earlier run.
   Commit only when asked. A scheduled run puts its fixes on a branch with a pull request and never pushes to `main`.
6. Exclude eslint 10+ from audit; do not update eslint beyond version 9.
