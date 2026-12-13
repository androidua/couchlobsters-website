# Couch Lobsters — Podcast Website

![Version](https://img.shields.io/badge/version-1.5.1-e8c96d) ![Deployed on Cloudflare Pages](https://img.shields.io/badge/hosted-Cloudflare%20Pages-orange)

The official website for **Couch Lobsters**, a film & TV series podcast hosted by Jess & Dima.

**Live site:** [couchlobsters.com](https://couchlobsters.com)

---

## About the Podcast

Each episode, Jess & Dima assign each other a film or TV series to watch — opinions are kept secret until recording day. Full spoilers throughout.

> "The film & series podcast made by amateurs for cinema enthusiasts."

**Listen on:**
- [Spotify](https://open.spotify.com/show/6KbzgmH3YRS2mc0cbjd82y)
- [Apple Podcasts](https://podcasts.apple.com/au/podcast/couch-lobsters/id1681472927)
- [Deezer](https://www.deezer.com/en/show/5945017)

**Follow us:**
- [Instagram](https://www.instagram.com/couchlobsters/)
- [Facebook](https://facebook.com/couchlobsters)

---

## Tech Stack

- Pure HTML, CSS, and JavaScript — no frameworks, nothing to install
- Hosted on [Cloudflare Pages](https://pages.cloudflare.com/) — auto-deploys on push to `main`
- Episode data driven from a single JS array in `episodes-data.js`
- `build_pages.js` turns the data into static HTML: a page per episode, the card lists and the sitemap
- Episodes auto-synced daily from the podcast RSS feed via GitHub Actions
  (Apple Podcasts links filled from the iTunes API and retried until Apple indexes them;
  a follow-up issue tracks manual steps)
- Sync workflows keep themselves enabled (GitHub disables idle cron workflows after 60 days)
- Watching picks managed in Google Sheets, synced every 6 hours to `watching-data.js`
- Syncs stop with a clear error, rather than publishing, when a source is empty or malformed
- CI validation on every push — data shape, URL safety, HTML invariants, pages up to date
- Self-hosted fonts; no third-party requests except artwork and Cloudflare analytics
- Security headers + CSP via Cloudflare Pages `_headers` (no `unsafe-inline`)

## Project Structure

```
├── index.html        — Homepage (hero, latest episodes, upcoming teasers, platform links)
├── episodes.html     — All episodes grid
├── episodes/         — One page per episode (generated)
├── watching.html     — What We're Watching (filterable grid)
├── about.html        — About the show and hosts
├── 404.html          — Not-found page (real 404 status; noindex)
├── style.css         — Dark cinematic theme, gold accent #e8c96d
├── fonts/            — Self-hosted fonts + licence
├── episodes-data.js  — Episode data array + UPCOMING_EPISODES teaser config
├── episode-notes.json — Episode descriptions (auto-synced from the RSS feed)
├── watching-data.js  — Watching picks (auto-synced from Google Sheets)
├── main.js           — Nav toggle, image fallbacks, watching filters
├── logo.jpg          — Self-hosted podcast logo (640×640)
├── favicon.jpg / favicon.ico — Self-hosted favicons (Safari needs the .ico)
├── robots.txt / sitemap.xml  — Crawler directives + page index
├── _headers          — Cloudflare Pages security headers (HSTS, CSP, etc.)
├── .github/workflows/sync-episodes.yml — Daily RSS → episodes-data.js sync
├── .github/workflows/sync-watching.yml — 6-hourly Google Sheets → watching-data.js sync
├── .github/workflows/validate.yml      — CI guardrail on every push
└── .github/scripts/  — build_pages.js, sync_episodes.py, sync_watching.py, validate.js
```

---

## Versioning

This project follows [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`):

| Bump | When to use | Example change |
|------|-------------|----------------|
| **Major** (`v2.0.0`) | Significant new features | Donations, membership, player |
| **Minor** (`v1.1.0`) | New pages or sections | New About section, search page |
| **Patch** (`v1.0.1`) | Small updates | Episode added, text fix, spelling |

See all releases on the [Tags page](https://github.com/androidua/couchlobsters-website/tags).
