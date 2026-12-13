# Couch Lobsters Website — Project Context for Claude Code

This file tells Claude Code everything it needs to know about this project.
Place this file in the root of the `couchlobsters-website` repo.

---

## What This Project Is

A static podcast website for **Couch Lobsters** — a film & TV series podcast hosted by
Jess & Dima. Plain HTML/CSS/JS, no frameworks and nothing to install. One script,
`node .github/scripts/build_pages.js`, turns the data files into static HTML; the result is committed.

**Live domain:** couchlobsters.com  
**GitHub repo:** https://github.com/androidua/couchlobsters-website  
**Hosting:** Cloudflare Pages (auto-deploys when changes are pushed to `main` branch)  
**www:** `www.couchlobsters.com` 301-redirects to the apex via a Cloudflare **Redirect Rule** (dashboard →
Rules → Redirect Rules, "www → apex") — it lives in Cloudflare, not this repo. The `www` DNS record must stay
proxied (orange cloud) or the rule stops firing and www returns HTTP 522 (the Pages project only lists the apex).  
**Email:** nobody sends from @couchlobsters.com, so DNS blocks it (SPF `-all`, DMARC `p=reject`). Before
anyone starts, change SPF to `v=spf1 include:_spf.google.com ~all`, turn on DKIM in Google Admin, and only then
relax DMARC to `p=none`, tightening it again once mail passes.  
**Search Console:** domain property under Dima's personal Google account (verified by the DNS TXT record, so don't
delete those). Sitemap submitted 13 Dec 2026.  
**Uptime:** UptimeRobot checks `/episodes` every 5 minutes for the text `episode-card`.  
**Workflow:** Edit files → run `build_pages.js` if data changed → `git push` → Cloudflare deploys in ~2 minutes

---

## File Structure

```
couchlobsters-website/
├── index.html          ← Homepage (hero, concept, latest episodes, platform links, upcoming episode teasers)
├── episodes.html       ← All episodes page (full grid of all episodes)
├── episodes/           ← One page per episode — GENERATED, never edit by hand
├── watching.html       ← What We're Watching page (filterable grid: status × person × year)
├── about.html          ← About page (show description + host bios)
├── 404.html            ← Not-found page — its presence makes Cloudflare return real 404s (root-absolute paths, noindex).
│                         Episode pages copy their nav and footer from here
├── style.css           ← All styles (dark cinematic theme, gold accent #e8c96d)
├── fonts/              ← Self-hosted fonts (latin subset, woff2) + licence
├── episodes-data.js    ← Episode data array + UPCOMING_EPISODES teaser config (data only — read by the build, not the browser)
├── episode-notes.json  ← Episode descriptions — auto-synced from the RSS feed (do not edit manually)
├── watching-data.js    ← Watching picks — auto-generated from Google Sheets (do not edit manually)
├── main.js             ← Nav toggle, image fallbacks, watching filters (no rendering)
├── logo.jpg            ← Self-hosted podcast logo (640×640 JPEG) — nav/hero/footer images + og:image on the main pages
├── favicon.jpg         ← Self-hosted podcast logo (300×300 JPEG) — used as <link rel="icon"> on all pages
├── favicon.ico         ← ICO binary (16×16 + 64×64 PNG) — required for Safari's /favicon.ico domain lookup
├── robots.txt          ← Allow all + sitemap pointer (Cloudflare adds its AI-crawler rules on top)
├── sitemap.xml         ← All pages (extensionless URLs) — GENERATED, including <lastmod>
├── _headers            ← Cloudflare Pages security headers (CSP, X-Frame-Options, etc.)
├── .github/workflows/sync-watching.yml  ← 6-hourly GitHub Action: Google Sheets CSV → watching-data.js → pages
├── .github/workflows/sync-episodes.yml  ← Daily GitHub Action: RSS → episodes-data.js → pages + follow-up issue
├── .github/workflows/validate.yml       ← CI guardrail: validates data files + HTML invariants on every push
├── .github/scripts/build_pages.js       ← Builds episode pages, card lists and sitemap from the data files
├── .github/scripts/sync_episodes.py     ← RSS parser (fills + retries Apple links via iTunes API, copies descriptions)
├── .github/scripts/sync_watching.py     ← Google Sheets CSV → watching-data.js
├── .github/scripts/validate.js          ← Validation script shared by CI and both sync workflows
└── CLAUDE.md           ← This file
```

---

## How the Site Works

- **Nothing to install.** Pure HTML, CSS, JavaScript. No npm, no webpack.
- **Cards and episode pages are built ahead of time.** `build_pages.js` reads the three data files and writes
  `episodes/*.html`, `sitemap.xml`, and everything between the `<!-- build:x -->` markers in `index.html`,
  `episodes.html` and `watching.html`. Edit outside the markers; anything inside is overwritten.
  Run it after editing a data file, `404.html`'s nav/footer, or the script itself. If you forget, validation
  fails on push, and the next daily sync rebuilds. It is static on purpose: search engines get a page per
  episode, and lists drawn by JS made the footer jump (layout shift 0.6).
- **Episode URLs** are `/episodes/<num>-<title>`. Changing a title changes its URL, so add a `_redirects` line if
  you do. Card links to them are extensionless, unlike the nav links, so `python3 -m http.server` shows a
  404 when you click one; add `.html` to preview.
- **Homepage** shows the latest 6 episodes on desktop, 4 on mobile.
- **"Currently Watching" on the homepage** hides itself when the newest "Watching" pick is over 90 days old
  (`WATCHING_MAX_AGE_DAYS` in `main.js`).
- **Upcoming-episode teasers** are driven by the `UPCOMING_EPISODES` array in `episodes-data.js` (one card per
  entry; `status: "recorded"` shows a "✳ Recorded · Releasing Soon" badge). Set to `[]` to hide the section.
- **Episodes auto-sync daily.** `.github/workflows/sync-episodes.yml` fetches the RSS feed, prepends new episodes
  to `EPISODES`, copies descriptions to `episode-notes.json`, fills per-episode Apple links via the iTunes Lookup
  API, rebuilds the pages, and opens a GitHub issue listing the remaining manual steps (Spotify per-episode link, teaser update). Spotify episode
  URLs are NOT available via any unauthenticated API — new episodes get the show URL until pasted manually
  (for the *latest* episode only, `open.spotify.com/embed/show/<id>` exposes its `spotify:episode:` ID).
  Signed-out visitors can also see the episode links on the show's normal Spotify page, so they can be read in a browser.
  If Apple hasn't indexed an episode yet, it keeps the Apple show URL and every later run retries the lookup.
- **Syncs fail loudly.** A run goes red, and nothing is committed, if the feed is empty or moved, an episode has no
  number, a repeated number or a gap, the Sheet loses a column or over half its picks, or a row has an unknown host,
  status or month. The log names the problem. After clearing out the Sheet on purpose, run the watching sync by hand
  with "Allow fewer picks" ticked.
- **Scheduled workflows keep themselves alive.** GitHub disables cron workflows in public repos after 60 days
  without a push (this happened 2026-09-07 and ep 28 was missed). Each sync's last step calls
  `PUT /actions/workflows/<file>/enable` for both syncs (`actions: write`) to reset that clock — no dummy commits.
  Check state with `gh workflow list --all`; re-enable with `gh workflow enable <name>`.
- **Episode artwork** is hotlinked from the podcast host (podcloud.fr). The pages use its resized copies
  (`medium_` 512px on cards, `big_` 1024px for sharing); the 2048px originals are ~4× heavier.
- **What We're Watching** is a filterable page (`watching.html`) showing picks by Jess & Dima.
  Data lives in `watching-data.js` (auto-generated — do not edit manually).
  Managed via Google Sheets; a GitHub Actions workflow (`.github/workflows/sync-watching.yml`) fetches the sheet
  as CSV every 6 hours and commits `watching-data.js` only when content has changed.
- **CI validation** (`.github/workflows/validate.yml` → `.github/scripts/validate.js`) runs on every push and
  inside both sync workflows before committing: JS syntax, episode/watching data shape, https-only URLs,
  artwork hosts allowed by the CSP,
  no bare `rel="noopener"`, no inline `onerror=`, no hardcoded episode counts, sitemap well-formedness, pages up to date.
- **Brand images are self-hosted**: `logo.jpg` (640×640, nav/hero/footer + og:image), `favicon.jpg` (300×300,
  `<link rel="icon">` on all pages) + `favicon.ico` (binary ICO in repo root — Safari auto-requests
  `/favicon.ico` for root-domain URLs; without this file Cloudflare Pages serves `index.html` instead, causing
  the tab icon to fall back to a letter). Never hotlink brand images from the Spotify CDN — those URLs rotate.
- **Fonts** are self-hosted in `fonts/`: Bebas Neue (display), DM Sans (body), Playfair Display (italic accents).
- **Security headers** are set in `_headers` (Cloudflare Pages format). CSP allowlists Cloudflare Insights and podcast image CDNs.

---

## Design System

| Element | Value |
|---------|-------|
| Background | `#0d0d0d` (near black) |
| Card background | `#1c1c1c` |
| Accent colour | `#e8c96d` (warm gold) |
| Danger/warning | `#c94b3a` (deep red) |
| Text | `#f0ece4` |
| Muted text | `#888` |
| Display font | Bebas Neue |
| Body font | DM Sans |
| Italic accent font | Playfair Display |

---

## About the Podcast

- **Name:** Couch Lobsters
- **Hosts:** Jess (Jessica Schaltin) & Dima (Dmytro)
- **Format:** Each episode, they assign each other a film or TV series to watch.
  Opinions are kept secret until recording day. Full spoilers throughout.
- **Tagline:** "The film & series podcast made by amateurs for cinema enthusiasts."
- **Episodes:** 28 published (as of September 2026), released roughly every 4–8 weeks — live count is always `EPISODES.length`
- **Based in:** Australia

### Platform Links
- Spotify: https://open.spotify.com/show/6KbzgmH3YRS2mc0cbjd82y
- Apple Podcasts: https://podcasts.apple.com/au/podcast/couch-lobsters/id1681472927
- Deezer: https://www.deezer.com/en/show/5945017
- Instagram: https://www.instagram.com/couchlobsters/
- Facebook: https://facebook.com/couchlobsters
- RSS Feed: https://couch-lobsters.lepodcast.fr/rss

### Host Social Links
- Dima Instagram: https://www.instagram.com/androidua/
- Dima Facebook: https://www.facebook.com/dima.bond
- Jess Instagram: https://www.instagram.com/jessschltn/
- Jess Facebook: https://www.facebook.com/jessica.schaltin
- Jess Bluesky: @Bad_Penguin

---

## How to Update the Upcoming Episode Teasers

The homepage "Next Episode" section renders one card per entry of the `UPCOMING_EPISODES`
array at the top of `episodes-data.js` (two cards sit side by side on desktop).

**The user only needs to say:** the two film names (with years), plus whether the episode is
already recorded or still to be recorded (and an expected/recording date if known).
Claude should handle everything else — finding artwork URLs from TMDB and updating the file.

```javascript
const UPCOMING_EPISODES = [
  {
    films: ["Film A (year)", "Film B (year)"],   // shown as "A VS B" on the card
    artworks: [
      "https://...",   // poster for Film A — use TMDB: https://www.themoviedb.org/
      "https://..."    // poster for Film B — TMDB URL format: https://image.tmdb.org/t/p/w500/POSTER_PATH.jpg
    ],
    status: "recorded",       // "recorded" → "✳ Recorded · Releasing Soon" badge
                              // "scheduled" → "Coming Soon" badge (+ expectedDate if set)
    label: "Next Episode",    // optional card label; defaults to "Next Episode"
    teaser: null,             // optional one-line tagline e.g. "Two classics. One winner." — or null
    expectedDate: null        // free-form string e.g. "Recording 11 July" — or null to omit
  }
];
```

Then run `node .github/scripts/build_pages.js` and commit the result.

**When an episode is published:** remove its entry from `UPCOMING_EPISODES` (the daily
episode sync adds it to `EPISODES` automatically, and the sync's follow-up issue reminds you).

**To hide the section entirely** (e.g. between seasons): set `UPCOMING_EPISODES = []`.

**TMDB poster URL pattern:** `https://image.tmdb.org/t/p/w500/POSTER_PATH.jpg`
Find it by searching the film on https://www.themoviedb.org/ and copying the poster path from the image URL
(the film page's `og:image` has it). Use `image.tmdb.org` directly — `media.themoviedb.org` now 301-redirects
there, costing an extra round trip per poster. Confirm the right film by director/year: titles collide
(e.g. several films are called "The Raid").

---

## How to Add a New Episode

**Normally automatic.** The daily `sync-episodes.yml` workflow adds new episodes from the
RSS feed (including Apple links and sitemap updates) and opens a follow-up issue for the
two remaining manual steps: the Spotify per-episode link and the `UPCOMING_EPISODES` cleanup.

To add one manually (or fix a synced entry), edit the **top** of the `EPISODES` array
in `episodes-data.js`, then run `node .github/scripts/build_pages.js`. Each episode object looks like this:

```javascript
{
  num: 28,                          // Episode number
  title: "Film A (year) VS Film B (year)",
  date: "2026-03-15",               // YYYY-MM-DD format
  duration: "1h 45m",
  artwork: "https://...",           // URL from RSS feed itunes:image tag
  spotifyUrl: "https://open.spotify.com/episode/...",
  appleUrl: "https://podcasts.apple.com/au/podcast/...",
  films: ["Film A (year)", "Film B (year)"],
  blurb: "Two or three funny sentences." // optional, see below
}
```

### Episode blurbs

Each episode page shows the entry's optional `blurb`. Without one it shows the podcast host's description
from `episode-notes.json`. A blurb wins even if that description is improved later.

- Two to four short sentences, 35–60 words, in the hosts' voice: dry, warm, a bit silly, Australian spelling
- Set the two films against each other and land a joke at the end. Name a film, actor or director where it
  fits, since this is the text search engines read
- Source: the scripts in the Couchlobsters folder on Google Drive, one folder per episode. Use facts and jokes
  from them, but check the facts, don't invent opinions the hosts didn't give, and leave out personal stories
- No twist spoilers: people land here from search before they have listened

To find the artwork URL and episode links for a new episode, check the RSS feed:
https://couch-lobsters.lepodcast.fr/rss

---

## Deploying Changes

This is a **solo project** — push directly to `main`. No branches, no pull requests.

```bash
node .github/scripts/build_pages.js   # only needed if data changed
node .github/scripts/validate.js
git add .
git commit -m "Brief description of what changed"
git push
```

Cloudflare Pages will auto-deploy within ~2 minutes.
The live site is at https://couchlobsters.com.

---

## Versioning

Semantic versioning — bump in README badge + git tag in same commit:
- **Patch** (x.x.N): bug fixes, responsive tweaks, copy changes
- **Minor** (x.N.0): new features (e.g. teaser section, episode sync)
- **Major** (N.0.0): significant redesigns

```bash
git tag vX.Y.Z && git push origin vX.Y.Z
```

Current version: **v1.6.0**

### Pre-commit README checklist (minor and major bumps)

Before committing a **minor or major** version bump, always check:
- [ ] README version badge updated (`![Version](https://img.shields.io/badge/version-X.Y.Z-e8c96d)`)
- [ ] README **Tech Stack** still accurately describes how the site works
- [ ] README **Project Structure** lists all key files
- [ ] CLAUDE.md **File Structure** and **How the Site Works** are up to date

---

## Things Still To Do

- [ ] Add host photos to About page when available
- [ ] Episodes 9 and 27 are missing from Spotify (checked 13 Dec 2026), so both use the show URL. Episode 27's
      link worked in July. Find out why, then paste the new links
- [ ] Copy the blurbs from `episodes-data.js` into the podcast host's descriptions, so Spotify and Apple show
      them too (the site already does)
- [ ] Set the podcast's website to couchlobsters.com in the podcast host (the feed's main link is lepodcast.fr)

---

## SEO Standards

Every page must maintain all of the following. Never add a page without them.

### Required per-page tags
- `<title>` — unique, descriptive, under ~60 characters
- `<meta name="description">` — unique, 140–160 characters
- `<link rel="canonical">` — full absolute **extensionless** URL (`https://couchlobsters.com/episodes`, not
  `episodes.html` — Cloudflare Pages 308-redirects `.html` URLs, and a canonical must not redirect).
  Same for `og:url`, JSON-LD URLs and sitemap `<loc>`s; validate.js enforces it. Relative nav links keep
  `.html` so the local `python3 -m http.server` preview still works.
- `<link rel="alternate" type="application/rss+xml">` — podcast RSS autodiscovery

### Open Graph (all required)
```html
<meta property="og:type" content="website">
<meta property="og:site_name" content="Couch Lobsters">
<meta property="og:locale" content="en_AU">
<meta property="og:url" content="https://couchlobsters.com/PAGE">
<meta property="og:title" content="…">
<meta property="og:description" content="…">
<meta property="og:image" content="…">
<meta property="og:image:width" content="640">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="…">
```

### Twitter Card (all required)
```html
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="…">
<meta name="twitter:description" content="…">
<meta name="twitter:image" content="…">
```
`summary` (not `summary_large_image`) — the share image is the square 640×640 logo;
the large card format expects 2:1 landscape art and would crop it badly.

### JSON-LD structured data
- `index.html`: `PodcastSeries` (with `sameAs` profiles + `webFeed`) + `WebSite` in a `@graph`
- `episodes.html`: `BreadcrumbList` + `ItemList` linking to the episode pages (generated)
- `episodes/*.html`: `PodcastEpisode` + `BreadcrumbList` (generated)
- `watching.html` / `about.html`: `BreadcrumbList` (+ `Person` × 2 on about)
- `<script type="application/ld+json">` is CSP-exempt — no `script-src` changes needed

### sitemap.xml
Generated by `build_pages.js`, which moves `<lastmod>` to today when a page's built content changes. For hand edits
(`about.html`, or copy outside the build markers) update the date yourself; the build keeps it. `watching.html` uses `changefreq="weekly"` (auto-synced from Sheets).

### 404 page
`404.html` is the one exception to the per-page tags above: `noindex`, no canonical/OG/sitemap entry, and
root-absolute asset paths (`/style.css`) because Cloudflare serves it at any depth. Deleting it would switch
Pages back to SPA mode (every unknown URL → 200 + homepage).

### Links
All external links must use `target="_blank" rel="noopener noreferrer"` — both attributes are required.

---

## Security Standards

Security headers live in `_headers` (Cloudflare Pages format). Keep all of these present:

| Header | Value | Purpose |
|--------|-------|---------|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Forces HTTPS (HSTS) |
| `X-Frame-Options` | `DENY` | Blocks iframe embedding (legacy browsers) |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME-type sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits referrer leakage |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` | Locks down browser APIs |
| `Content-Security-Policy` | See `_headers` for full allowlist | Controls allowed resource origins |
| `frame-ancestors 'none'` | Part of CSP | Modern clickjacking prevention |

### CSP rules
- No `'unsafe-inline'` in `style-src` — use CSS classes (`.is-visible` pattern) instead of inline styles in JS
- All new external image domains (e.g. TMDB posters, new CDNs) must be added to `img-src` in `_headers`
- `<script type="application/ld+json">` is data, not a script — CSP-exempt

### JS security practices
- In `build_pages.js`, every value from a data file must pass through `escapeHtml()`, and every URL through
  `safeUrl()` first (`escapeHtml(safeUrl(url))`) — the feed and the Sheet are outside input
- JSON-LD goes through `jsonLd()`, which escapes `<` so a title can't close the script tag
- Keep rendering out of `main.js`: it shows and hides what is already in the HTML, and uses no `innerHTML`
- **Never use `onerror="..."` inline event attributes** — treated as `'unsafe-inline'` by CSP `script-src`; blocked by the site's own headers
- Image fallbacks are handled by `attachImageFallbacks()`, driven by an attribute on the `<img>`:
  - `data-fallback="/logo.jpg"` swaps in the podcast cover
  - `data-fallback="remove"` removes the image (e.g. teaser posters)
