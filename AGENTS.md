# Curious Programmer - Agent Reference

This website is Clarice Bouwer's personal blog and portfolio. Domain: `curiousprogrammer.dev`. Active since 2015.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

## Important

**Before every update:**
You are contributing to my production personal blog website in Next.js.
It is important that the code is clean, well-structured, and follows best practices.
You should also ensure that the website is functional, responsive and accessible.

**After every update:**

- Update the stack and project layout in AGENTS.md when changes are made to either.
- Run `pnpm format` to format all files.
- Run `pnpm lint` to check for linting errors.
- Always lock dependencies in package.json to specific versions, never use version ranges (e.g., ^1.0.0 or ~1.0.0).

---

## Stack

| Category            | Technology                  | Version | Notes                                                                                               |
| ------------------- | --------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| Framework           | Next.js                     | 16.5.1  | App Router, TypeScript, React 19                                                                    |
| Package Manager     | pnpm                        | 12.8.1  | Pinned via `packageManager`; settings (`saveExact`, `allowBuilds`) in `pnpm-workspace.yaml`         |
| Language            | TypeScript                  | 6.0.3   | Strict mode, target ES2017                                                                          |
| Styling             | Tailwind CSS                | 4       | Via `@tailwindcss/postcss`                                                                          |
| UI Components       | Own components              | —       | Button, badge, modal, tooltip, spinner, table in `components/`; colour palette in `app/globals.css` |
| Content Management  | `@content-collections/core` | 0.15.2  | Markdown files transformed at build time                                                            |
| Markdown Rendering  | `react-markdown`            | —       | With `remark-gfm` + `rehype-raw`; custom overrides in `components/markdown.tsx`                     |
| Syntax Highlighting | `react-syntax-highlighter`  | —       | Used in `components/code-block.tsx`                                                                 |
| Diagrams            | Mermaid                     | 11.17.2 | Via `components/mermaid.tsx`                                                                        |
| Search              | Algolia                     | —       | `algoliasearch` 5.55.2 + `react-instantsearch` 7.39.0; indexed via `scripts/search.mjs`             |
| Analytics           | Google Analytics            | —       | `lib/analytics.ts`, live site only                                                                  |
| Comments            | Utterances                  | —       | Dynamically injected in `components/comments.tsx`; repo `cbillowes/curious-programmer-mercury`      |
| SEO                 | Next.js metadata API        | —       | Native `metadata`/`generateMetadata` + `app/sitemap.ts`                                             |
| Icons               | `react-icons`               | 5.7.0   |                                                                                                     |
| Hosting             | Netlify                     | —       | Netlify Dev proxy                                                                                   |
| Fonts               | Google Fonts                | —       | Open Sans + Fira Code via `next/font/google`, defined in `lib/fonts.ts`                             |
| Linting             | ESLint                      | 9.39.5  | `eslint-config-next`                                                                                |
| Formatting          | Prettier                    | —       | With `prettier-plugin-tailwindcss` + `@ianvs/prettier-plugin-sort-imports`                          |
| Validation          | Zod                         | 4.6.7   | Used in content-collections schema definitions                                                      |
| Media Processing    | `sharp` + `ffmpeg` CLI      | 0.35.6  | Via Node scripts in `scripts/`; `ffmpeg` binary must be installed                                   |
| Music               | Web Audio API               | —       | Lo-fi loops in `public/music/`, synthesised by `scripts/make-music.mjs` (needs the `ffmpeg` binary) |
| PDF                 | `@react-pdf/renderer`       | 4.9.2   | Resume PDF in `components/resume-pdf.tsx`; fonts from `@fontsource/open-sans` 5.3.1                 |

---

## Scripts

| Script                 | Purpose                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| `pnpm dev`             | Start dev server + nodemon image watcher (concurrently)                    |
| `pnpm build`           | Production build                                                           |
| `pnpm start`           | Start production server                                                    |
| `pnpm lint`            | Run ESLint                                                                 |
| `pnpm format`          | Format all files with Prettier                                             |
| `pnpm format:check`    | Check formatting without writing                                           |
| `pnpm search:index`    | Push content to Algolia (requires `.env.production`)                       |
| `pnpm images:optimize` | Compress every image in `public/` at 80% quality and remake share images   |
| `pnpm images:list`     | List images used by content in `data/checks/images.txt`                    |
| `pnpm images:check`    | Refresh the list, report problems to `data/checks/broken.images.txt`       |
| `pnpm music:make`      | Make the music loops in `public/music/`; pass track ids to only make those |
| `pnpm links:list`      | List links used by content in `data/checks/links.txt`                      |
| `pnpm links:check`     | Refresh the list, report problems to `data/checks/broken.links.txt`        |

---

## Environment Variables

See `.env.example` for all required variables.

| Variable                         | Purpose                                                     |
| -------------------------------- | ----------------------------------------------------------- |
| `NEXT_PUBLIC_ALGOLIA_APP_ID`     | Algolia application ID                                      |
| `NEXT_PUBLIC_ALGOLIA_SEARCH_KEY` | Algolia public search key                                   |
| `NEXT_PUBLIC_WEBSITE_URL`        | Canonical URL (defaults to `https://curiousprogrammer.dev`) |
| `ALGOLIA_API_KEY`                | Algolia admin key (server-side, for indexing)               |

---

## Content Structure

Content lives in `data/` and is processed at build time by `content-collections`.

### Articles (`data/articles/YYYY/YYYY-MM-DD-slug.md`)

- Organized in year subdirectories (2015–2026)
- Route: `/blog/<slug>`
- Key frontmatter: `title`, `date`, `cover`, `credit`, `creditSource`, `creditLink`, `abstract`, `summary`, `tags[]`, `featured`, `slug` (optional override)
- `timeToRead` and `abstract` are computed at build time

### Scribbles (`data/scribbles/YYYY-MM-DD-slug.md`)

- Short-form tips/notes; flat directory
- Route: `/scribbles/<slug>`
- Same frontmatter pattern as articles; may include `devTo` URL

### Courses (`data/courses/<course-name>/`)

- 4 courses: `full-stack`, `git`, `jamstack`, `nextjs-blog`
- Each has `index.md` (course root) and numbered page files `NN-slug.md`
- Routes: `/courses/<slug>` (index) and `/courses/<slug>/<NN>/<page-slug>` (pages)

### Resume (`data/resume/`)

- ~35 files, one per role/education entry
- Route: `/resume/<slug>`
- Frontmatter includes a `resume:` object with `name`, `company`, `jobTitle`, `type`, `arrangement`, `location`, `start`, `end`, `tech[]`, `logo`, `website`, `category`

### Drafts (`data/drafts/`)

- Not wired into any content collection — not published, ignored by the build

---

## Markdown Custom Directives

Custom inline code directives supported in `components/markdown.tsx`:

| Directive                                 | Effect                                   |
| ----------------------------------------- | ---------------------------------------- |
| `` `youtube:URL` ``                       | Embeds YouTube iframe                    |
| `` `gif:filename:caption=...` ``          | Renders GIF player with still frame      |
| `` `alert:type=...:message` ``            | Renders an alert box                     |
| `` `tags:tag1,tag2` ``                    | Renders small blue badge tags            |
| `` `badge:className,text=...` ``          | Renders a badge                          |
| `` `pronounce:word` ``                    | Renders inline code style                |
| `` `img:...` ``                           | Renders ArticleImage component           |
| `` `kbd:⌘ Shift P` ``                     | Keyboard keys, separated by spaces       |
| Fenced code ` ```lang :title=filename `   | Syntax highlighted block with title      |
| Fenced ` ```mermaid `                     | Mermaid diagram in a rounded frame       |
| Fenced ` ```footnote `                    | Small centred caption; may contain HTML  |
| Lines starting with `>!`                  | Emphasised text; framed, but not a quote |
| `> [!WARNING]`, `> [!ALERT]`, `> [!NOTE]` | `>!` in orange, red or blue with an icon |
| Twitter embed code (`twitter-tweet`)      | Static tweet card; its script is dropped |

Emoji shortcodes are processed via `node-emoji` before markdown rendering.

---

## Key Conventions

1. **Pinned dependencies** — no `^` or `~` ranges in `package.json`; always use exact versions (`saveExact` in `pnpm-workspace.yaml` does this for `pnpm add`).
2. **Path alias** — `@/` maps to the project root (not `src/`).
3. **Content alias** — `content-collections` maps to `.content-collections/generated` (build-time generated types).
4. **`lib/` is for data access** — pure getter functions wrapping content-collections.
5. **`components/` is flat** — all ~40 components live directly in the directory without subdirectories.
6. **Hero images** in `public/hero/` have auto-generated share images in `public/share/` (same name, `.jpg`) used for OG meta tags.
7. **Replacing an image** — drop the new file into `public/` with the same name (any format) while `pnpm dev` runs: the watcher scales it down to 2560px wide and compresses it at 80% quality (PNGs to a 256-colour palette), overwrites its other formats, share image and GIF still from it, and clears the Next.js image cache. GIFs are never written by the scripts (not compressed, and not replaced by a dropped-in image of the same name), as re-encoding one can drop its animation; they are only read to make their copies and still. The image scripts take turns through a lock. An image counts as new when git sees it as added or changed and the scripts haven't seen that content (recorded in `node_modules/.cache/images/seen.json`).
8. **Titles are in Title Case** — in content frontmatter, lowercase only articles, coordinating conjunctions and prepositions of up to three letters (`a`, `the`, `and`, `to`, `in`, `via`…), except as the first or last word or after a colon or dash. Names keep their own casing (`npm`, `macOS`, `package.json`). The URL comes from the title unless `slug` is set, so set `slug` when rewording a published title.
9. **Tags belong to one group** — every tag used in content is listed in exactly one group in `data/tags.ts`, otherwise it is missing from `/tags`. Reuse a tag before adding one; at most five per post.
10. **`/about` is its own page** (`app/about/page.tsx`); the home page links to it and focuses on featured articles.

---

## Analytics

Google Analytics only runs on `curiousprogrammer.dev`, so nothing is sent from development or deploy previews, and only once the visitor accepts its cookies (`components/cookie-banner.tsx`). Page views, scrolls, outbound clicks and downloads are recorded by its enhanced measurement; don't send those by hand. Custom events are typed in `lib/analytics.ts`: add new ones there, register new parameters as custom dimensions in Google Analytics, and mention new kinds of data on the privacy page. Never put UTM parameters on links within the site, as they overwrite where the visitor came from.

---

## Project Layout

````text
/
├── AGENTS.md                        # Agent instructions (this file)
├── README.md                        # Auth provider links + dev command
├── package.json                     # Manifest, pinned versions, scripts, packageManager (pnpm)
├── pnpm-lock.yaml                   # pnpm lockfile
├── pnpm-workspace.yaml              # pnpm settings: saveExact, allowBuilds
├── next.config.ts                   # Next.js config: content-collections plugin, image remotePatterns, redirects
├── content-collections.ts           # Defines all 4 content collections (articles, scribbles, courses, resume)
├── tsconfig.json                    # TS config; path aliases: @/* → root, content-collections → .content-collections/generated
├── netlify.toml                     # Netlify Dev: port 3000 → 8888 proxy
├── nodemon.json                     # Watches public/**/*: makes GIF stills, .webp/.jpg copies and share images
├── .env.example                     # Documents required env vars
│
├── app/                             # Next.js App Router
│   ├── layout.tsx                   # Root layout: theme-mode script, fonts, GA, cookie banner
│   ├── error.tsx                    # Route error boundary: ErrorMessage inside the site header and footer
│   ├── not-found.tsx                # 404: NotFoundMessage + compact list of featured reads
│   ├── global-error.tsx             # Root layout error boundary: own document, styles, fonts and theme
│   ├── page.tsx                     # Home page: animated intro, lead + grid of featured articles, topics
│   ├── globals.css                  # Tailwind import, colour palette (incl. `primary`), animations (`animate-rise`, `reveal`…), article styles
│   ├── sitemap.ts                   # Dynamic sitemap
│   ├── blog/
│   │   ├── page.tsx                 # Full article list: filter by text, year, tag or featured
│   │   └── [slug]/page.tsx          # Single article OR year-filtered list
│   ├── scribbles/
│   │   ├── page.tsx                 # All scribbles list
│   │   └── [slug]/page.tsx          # Single scribble or year-filtered list
│   ├── courses/
│   │   ├── page.tsx                 # All courses list
│   │   ├── [slug]/page.tsx          # Course index page
│   │   └── [slug]/[number]/[pageSlug]/page.tsx  # Individual course page
│   ├── about/page.tsx               # About: small portrait, story at three lengths, "Fact or fib?" game, random post
│   ├── tags/page.tsx                # Tags: intro over the glyph field + the tag explorer
│   ├── tag/[tag]/page.tsx           # Content by tag
│   ├── resume/page.tsx              # Resume: intro with PDF download, summary, filterable timeline
│   ├── resume/clarice-bouwer-resume.pdf/route.tsx  # The resume PDF, rendered once at build time
│   ├── resume/[slug]/page.tsx       # Individual resume entry (static params, metadata)
│   ├── community/page.tsx           # Community guidelines, built from components/policy.tsx
│   ├── privacy/page.tsx             # Privacy policy: highlights, section links, sections built from components/policy.tsx
│   └── api/
│       └── search/route.ts          # GET — returns all content as JSON for Algolia indexing
│
├── components/                      # All shared React components (flat, ~40 files)
│   ├── header.tsx                   # Nav bar + sliding sidebar that fills the gutter up to the menu button; fixed text width
│   ├── footer.tsx
│   ├── page.tsx                     # Page wrapper (Header + Footer)
│   ├── markdown.tsx                 # ReactMarkdown renderer with custom directive handling
│   ├── content.tsx                  # ArticleContent, ScribbleContent, CourseContent; exports PageTitle
│   ├── callout.tsx                  # Emphasised text with an icon: `> [!WARNING]`, `> [!ALERT]`, `> [!NOTE]` (markdown)
│   ├── code-block.tsx               # Syntax-highlighted code block
│   ├── read-tracker.tsx             # Reports a post as read: end reached + enough time on the page (content.tsx)
│   ├── scroll-progress.tsx          # Reading progress bar + percentage; only on content pages (content.tsx, resume-entry.tsx)
│   ├── hero.tsx                     # Hero image with credit attribution
│   ├── hero-drift.tsx               # Slow zoom and pan of the hero image, with a pause button above the credit
│   ├── preview.tsx                  # Large article/course preview, alternating sides (courses, tag and year pages)
│   ├── content-list.tsx             # Blog + scribbles list by year: text/tag/featured filters, cover beside the active row
│   ├── year-chart.tsx               # Bar per year that filters the content list
│   ├── profile-intro.tsx            # Small portrait and title over the glyph field (about + resume pages)
│   ├── policy.tsx                   # Building blocks of the privacy + community pages: intro over the glyph field, sections, cards, lists
│   ├── scroll-row.tsx               # Buttons on one sideways-scrolling line, with arrows when they don't fit (resume + tags filters)
│   ├── tag-explorer.tsx             # Tags sized by use: search, category filter, random pick; press one for its newest posts
│   ├── story-length.tsx            # Radio buttons that switch between longer and shorter versions of a story (about page)
│   ├── fact-or-fib.tsx              # Guessing game about me; answers link to posts (about page)
│   ├── surprise.tsx                 # "Surprise me": rolls through the listed posts and settles on one
│   ├── tilt.tsx                     # Leans its content towards the mouse (preview covers)
│   ├── featured-article.tsx         # Large spotlight card, image above text, for the lead featured article
│   ├── music-player.tsx            # Header button with a list of lo-fi loops and the volume
│   ├── search.tsx                   # Algolia search: ⌘K command palette, suggestions, highlighted keyboard-navigable results
│   ├── cookie-banner.tsx            # Accept or decline Google Analytics cookies; CookieSettingsButton reopens it (privacy page)
│   ├── comments.tsx                 # Utterances comment widget
│   ├── page-contents.tsx            # "On this page": list of headings beside the text, or a button that opens it on smaller screens
│   ├── selection-toolbar.tsx        # Copy, share or comment on text selected in a content page (content.tsx)
│   ├── mermaid.tsx                  # Mermaid diagram renderer: site-palette theme, redrawn on light/dark change
│   ├── gif-player.tsx               # GIF player with still-frame toggle
│   ├── tweet.tsx                    # Tweet card drawn from Twitter embed code; nothing loaded from Twitter
│   ├── curious-field.tsx            # Home hero backdrop: code glyphs that lean towards the pointer, with a pause button
│   ├── pause-button.tsx             # Pause/play button for decorative animations (hero-drift.tsx, curious-field.tsx)
│   ├── button.tsx                   # Primary button
│   ├── badge.tsx                    # Small label/tag badge
│   ├── modal.tsx                    # Modal, ModalHeader, ModalBody, ModalFooter (portal, focus trap, Escape)
│   ├── tooltip.tsx                  # Hover/focus tooltip that flips and stays in the viewport
│   ├── spinner.tsx                  # Loading spinner
│   ├── shortcut.tsx                 # Keyboard shortcut drawn as keys: `kbd:⌘ K` (markdown)
│   ├── table.tsx                    # Table in a rounded, sideways-scrolling frame (markdown)
│   ├── status.tsx                   # StatusMessage: shared 404/error layout at header width (pill, headline, actions, terminal)
│   ├── error.tsx                    # ErrorMessage: StatusMessage with retry, home link, error reference and dev stack trace
│   ├── not-found.tsx                # NotFoundMessage: StatusMessage showing the missing path, home and blog links
│   ├── timeline.tsx                 # Resume timeline: category + skill filters, entry cards
│   ├── resume-entry.tsx             # Resume entry page: header, fact cards, lead, content (quote for testimonials), newer/older links
│   ├── entry-steps.tsx              # Dots + arrow keys that step through a resume category's entries
│   ├── skill-trail.tsx              # Resume entry tech badges: press one to see where else it was used
│   ├── resume-pdf.tsx               # Resume PDF: two A4 pages, only the latest three roles described (react-pdf, not for the browser)
│   └── resume-category.tsx          # Resume category icons, labels and colours; OS icons
│
├── lib/                             # Server-side data access and utilities
│   ├── analytics.ts                 # Google Analytics script for <head>, trackEvent() and every custom event, UTM links
│   ├── articles.ts                  # getArticles(), getArticlesByYear(), getArticlesByYearOrSlug()
│   ├── content-list.ts              # toContentListItems(), getTopTags(): post data for components/content-list.tsx
│   ├── scribbles.ts                 # getScribbles(), getScribbleBySlug(), getScribblesByYearOrSlug()
│   ├── courses.ts                   # getCourses(), getCourseBySlug(), getCoursePages()
│   ├── resume.ts                    # getResume(), getResumeBySlug(), getResumeSlugs(), getResumeGroups(), getResumeEntry(), CAREER_START_YEAR
│   ├── headings.ts                  # Rehype plugins for heading ids and outline; shared by the site and scripts/content.mjs
│   ├── emphasis.ts                  # Rehype plugin for `>!` emphasised text; shared by the site and scripts/content.mjs
│   ├── footnotes.ts                 # Rehype plugin for ```footnote captions (HTML allowed); shared by the site and scripts/content.mjs
│   ├── quote.ts                     # getQuoteUrl(), getQuoteShareLinks(): links to selected text (components/selection-toolbar.tsx)
│   ├── profile.ts                   # Name, headline, contacts and summary shared by the resume page and PDF
│   ├── tags.ts                      # getTags(), getTagLinks(), prettifyTag(), getByTag()
│   ├── taxonomy.ts                  # getTaxonomy(): tag categories and groups with each tag's newest posts
│   ├── music.ts                     # Plays the loops without gaps (Web Audio); outside React, so music carries on between pages
│   ├── config.ts                    # Env var constants (Algolia, website URL)
│   ├── glyph-field.ts               # Canvas drawing and animation loop behind components/curious-field.tsx
│   ├── fonts.ts                     # Open Sans + Fira Code font definitions, shared by the root layout and global error
│   ├── theme-mode.ts                # Light/dark/auto mode helpers + pre-paint script for <head>
│   └── utils.ts                     # cn(), toDateString(), extractExcerpt(), toHeroImageUrl(), slugify(), getPageMetadata()
│
├── hooks/
│   ├── use-click-outside.tsx        # useClickOutside() — outside click detection
│   ├── use-music.ts                 # useMusic() — track, status and volume of the music player
│   └── use-theme-mode.ts            # useThemeMode() — mode, computedMode, setMode, toggleMode
│
├── data/                            # Static content (processed by content-collections at build time)
│   ├── about.ts                     # Statements for the about page's "Fact or fib?" game
│   ├── music.ts                     # Tracks for the music player: titles, descriptions, tempo
│   ├── sidebar.ts                   # sidebarItems array + getGroup() helper
│   ├── tags.ts                      # Tag taxonomy: categories → subcategories → tags
│   ├── checks/                      # Generated content check reports
│   │   ├── images.txt               # List of images used by content, grouped by source file
│   │   ├── broken.images.txt        # Report of broken, suspicious and warned images
│   │   ├── links.txt                # List of links used by content, grouped by source file
│   │   └── broken.links.txt         # Report of broken, unverified and warned links
│   ├── articles/YYYY/               # Articles organized by year (2015–2026)
│   ├── scribbles/                   # Short-form posts (flat directory)
│   ├── courses/                     # 4 courses with index.md + numbered pages
│   ├── resume/                      # ~35 resume entry files
│   └── drafts/                      # Unpublished drafts (not wired into any collection)
│
├── scripts/                         # Node.js utility scripts (ES modules)
│   ├── search.mjs                   # Pushes content to Algolia index
│   ├── image-changes.mjs            # Shared by the image scripts: spots dropped-in images, clears Next image cache
│   ├── optimize-images.mjs          # Makes .webp/.jpg copies via sharp; a new image replaces its copies
│   ├── process-gifs.mjs             # Makes a -still.png of each GIF via ffmpeg (nodemon trigger)
│   ├── share-images.mjs             # Makes share/ JPEGs from hero/ images for OG tags; replaced with the hero
│   ├── make-music.mjs               # Scores of the music loops; writes public/music/ (`pnpm music:make`)
│   ├── synth.mjs                    # Instruments, drums and effects for make-music.mjs
│   ├── content.mjs                  # Shared by the check scripts: build, load and render content
│   ├── list-images.mjs              # Lists images used by content (`pnpm images:list`)
│   ├── check-images.mjs             # Checks the listed images load and are real images
│   ├── list-links.mjs               # Lists links used by content (`pnpm links:list`)
│   └── check-links.mjs              # Checks the listed links: site routes, anchors and remote URLs
│
└── public/                          # Static assets
    ├── hero/                        # Article/page hero images (.webp, .jpg, .png)
    ├── share/                       # Auto-generated OG share images (.jpg) from hero/
    ├── articles/                    # Per-article images referenced in markdown
    ├── music/                       # Lo-fi loops for the music player (.mp3), made by scripts/make-music.mjs
    ├── slides/                      # Talk slides linked from articles (reveal.js deck, PDF)
    └── logos/                       # Company/employer logos used in resume
````

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
