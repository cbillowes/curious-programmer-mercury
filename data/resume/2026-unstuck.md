---
slug: unstuck
share: unstuck.webp
resume:
  category: Project
  logo: unstuck.webp
  website: https://unstuck.aritycraft.com
  company: Project
  jobTitle: Unstuck
  type: Productivity and Self-Improvement Tool
  arrangement: Project
  location: Product
  start: 2026-09-29
  tech:
    - TypeScript
    - Next.js
    - Supabase
    - Claude
    - Codex
    - Higgsfield
    - AI integration
  summary: Unstuck, a web app with an AI companion that helps people who feel stuck turn reflection into small, doable plans. I weighed heavily in product, design and engineering, directing AI coding agents. The stack is Next.js, TypeScript, Supabase and Anthropic/OpenAI. In under three months it went from first commit to a full product with encrypted user writing, subscription billing, data export and about 2,100 automated tests.
---

Unstuck is a web app I designed and built, in collaboration with Faethm, to help people who are procrastinating, overwhelmed or stuck find a way forward. It's based on the Desire Framework, a five-step guided reflection that ends in small, doable plans. Around that core we built a diary, mood check-ins, plans with checklists and a problem-solving tool with a variety of built-in frameworks. There's also an AI companion that can look across what someone has written and help them dig deeper.

The stack is Next.js 16 and TypeScript on Supabase (Postgres with row-level security), and the AI runs through Anthropic and OpenAI. I weighed heavily in product, design and engineering, including:

- per-user encryption of everything people write
- subscription billing with Paddle
- data export to PDF and CSV
- push and email notifications
- admin tools

Most of the code was written with AI coding agents (Claude Code, Codex and Higgsfield) under my direction. I set the architecture, conventions, quality bar and product decisions.

I made the first commit on 29 September 2026 and shipped a working product within days: the guided reflection, AI brainstorming, pricing and legal pages. October was the most intensive month, with about 500 of the project's roughly 980 commits, as the core features went in. In November and December the work shifted to depth and polish: reworking navigation, a richer AI companion with adjustable depth, flexible billing (yearly plans, pausing, refunds), and privacy and data-ownership features. Over that time I built a disciplined engineering process: about 2,100 automated tests, 219 database migrations, dependency and security audits, and a public changelog updated with each release.

`tags: Web Development, Next.js, TypeScript, Netlify, pnpm, Supabase, Claude, Codex, Higgsfield, AI integration`
