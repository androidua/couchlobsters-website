#!/usr/bin/env node
// Builds the static HTML that depends on data:
//   - one page per episode          → episodes/<num>-<title>.html
//   - the card lists                → index.html, episodes.html, watching.html
//                                     (only between <!-- build:x --> markers)
//   - sitemap.xml
//
// Sources: episodes-data.js, episode-notes.json, watching-data.js.
//
//   node .github/scripts/build_pages.js           write anything that changed
//   node .github/scripts/build_pages.js --check   exit 1 if output is out of date
//
// Both sync workflows run this before committing. Run it by hand after editing
// a data file; validate.js fails if you forget, and the next sync fixes it.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const SITE = 'https://couchlobsters.com';
const SPOTIFY_SHOW = 'https://open.spotify.com/show/6KbzgmH3YRS2mc0cbjd82y';
const DEEZER_SHOW = 'https://www.deezer.com/en/show/5945017';
const ARTWORK_FALLBACK = '/logo.jpg';

const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadData(file, names) {
  return new Function(`${read(file)}\nreturn { ${names.join(', ')} };`)();
}

// ── Helpers ───────────────────────────────────────────────────────────────────

// Every value from the feed or the Sheet goes through escapeHtml(); every URL
// goes through safeUrl() first, so neither can inject markup or javascript:.
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  return typeof url === 'string' && url.startsWith('https://') ? url : '#';
}

// JSON inside <script>: escape "<" so a title can't close the tag early.
const jsonLd = data =>
  `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, '\\u003c')}\n  </script>`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

// "2026-06-07" → "7 June 2026"
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

// "2026-02" → "Feb 2026"
function formatMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

// "1h 24m" → "PT1H24M"
function isoDuration(str) {
  const h = /(\d+)\s*h/.exec(str || '');
  const m = /(\d+)\s*m/.exec(str || '');
  if (!h && !m) return undefined;
  return 'PT' + (h ? Number(h[1]) + 'H' : '') + (m ? Number(m[1]) + 'M' : '');
}

// The podcast host keeps resized copies next to each 2048px original:
// big_ = 1024px, medium_ = 512px. Other hosts are left alone.
function artworkSize(url, size) {
  return /^https:\/\/uploads\.podcloud\.fr\/uploads\/covers\//.test(url)
    ? url.replace(/\/([^/]+)$/, `/${size}_$1`)
    : url;
}

// The page address comes from the number and title, so retitling an episode
// changes its URL. Add a line to _redirects if you ever do that.
function slug(ep) {
  const words = ep.title
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${ep.num}-${words}`;
}

// Shorten to a whole word, for search snippets.
function clip(text, max) {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,.;:]$/, '') + '…';
}

const isEpisodeLink = url => url.includes('/episode/');

// Replace what sits between <!-- build:name --> and <!-- /build:name -->.
function fill(html, name, content) {
  const open = `<!-- build:${name} -->`;
  const close = `<!-- /build:${name} -->`;
  const start = html.indexOf(open);
  const end = html.indexOf(close);
  if (start < 0 || end < start) throw new Error(`marker "${name}" not found`);
  return html.slice(0, start + open.length) + content + html.slice(end);
}

const ICON_SPOTIFY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>';
const ICON_APPLE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';

const EXTERNAL = 'target="_blank" rel="noopener noreferrer"';

// ── Cards ─────────────────────────────────────────────────────────────────────

// `h` is the heading level that fits the page outline (h2 or h3). `first` marks
// a card that is on screen straight away, so its cover shouldn't wait.
function episodeCard(ep, h, first = false) {
  const title = escapeHtml(ep.title);
  const href = `/episodes/${slug(ep)}`;
  return `
        <article class="episode-card">
          <a href="${href}" class="episode-card-artwork-wrap" tabindex="-1" aria-hidden="true">
            <img class="episode-card-artwork" src="${escapeHtml(safeUrl(artworkSize(ep.artwork, 'medium')))}" alt="" width="512" height="512" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} data-fallback="${ARTWORK_FALLBACK}">
          </a>
          <div class="episode-card-body">
            <div class="episode-card-meta">
              <span class="episode-card-num">EP ${escapeHtml(ep.num)}</span>
              <span class="episode-card-duration">${escapeHtml(ep.duration)}</span>
            </div>
            <${h} class="episode-card-title"><a href="${href}">${title}</a></${h}>
            <div class="episode-card-date">${escapeHtml(formatDate(ep.date))}</div>
            <div class="episode-card-links">
              <a href="${escapeHtml(safeUrl(ep.spotifyUrl))}" ${EXTERNAL} class="ep-link ep-link-spotify" aria-label="Spotify: ${title}">${ICON_SPOTIFY} Spotify</a>
              <a href="${escapeHtml(safeUrl(ep.appleUrl))}" ${EXTERNAL} class="ep-link ep-link-apple" aria-label="Apple Podcasts: ${title}">${ICON_APPLE} Apple</a>
            </div>
          </div>
        </article>`;
}

function teaserCard(next) {
  const film = (i, side) => {
    const title = next.films[i] || '';
    const art = safeUrl(next.artworks && next.artworks[i]);
    const img = art === '#' ? '' :
      `<img src="${escapeHtml(art)}" alt="${escapeHtml(title)} poster" class="teaser-film-poster" loading="lazy" data-fallback="remove">`;
    return `
              <div class="teaser-film">
                <div class="teaser-film-art teaser-film-art--${side}">${img}</div>
                <p class="teaser-film-title">${escapeHtml(title)}</p>
              </div>`;
  };
  // "recorded" = in the can, awaiting release; anything else = still to be made
  const recorded = next.status === 'recorded';
  const badge = recorded
    ? '✳ Recorded · Releasing Soon'
    : (next.expectedDate ? `Coming Soon · ${escapeHtml(next.expectedDate)}` : 'Coming Soon');
  const tagline = next.teaser
    ? `\n            <p class="teaser-tagline">"${escapeHtml(next.teaser)}"</p>` : '';
  return `
          <div class="teaser-card">
            <div class="teaser-header">
              <span class="teaser-label">◆ ${escapeHtml(next.label || 'Next Episode')}</span>
              <span class="teaser-badge${recorded ? ' teaser-badge--soon' : ''}">${badge}</span>
            </div>
            <div class="teaser-films">${film(0, 'a')}
              <div class="teaser-vs">VS</div>${film(1, 'b')}
            </div>${tagline}
          </div>`;
}

const STATUS_CLASS = { 'Watching': 'watching', 'Watched': 'watched', 'Want to Watch': 'want' };

function watchCard(item, h) {
  const who = escapeHtml(item.who);
  const note = item.notes ? `\n          <p class="watch-note">“${escapeHtml(item.notes)}”</p>` : '';
  return `
        <div class="watch-card" data-status="${escapeHtml(item.status)}" data-who="${who}" data-year="${escapeHtml(item.date.slice(0, 4))}">
          <div class="watch-card-top">
            <span class="watch-type-badge">${escapeHtml(item.type)}</span>
            <span class="watch-status-badge watch-status--${STATUS_CLASS[item.status] || 'want'}">${escapeHtml(item.status)}</span>
          </div>
          <${h} class="watch-title">${escapeHtml(item.title)}</${h}>
          <div class="watch-meta">
            <div class="watch-avatar watch-avatar--${item.who === 'Jess' ? 'jess' : 'dima'}" aria-hidden="true">${who.charAt(0)}</div>
            <div class="watch-meta-text">
              <span class="watch-who">${who}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(formatMonth(item.date))}</span>
            </div>
          </div>${note}
        </div>`;
}

// ── Page sections ─────────────────────────────────────────────────────────────

function teaserSection(upcoming) {
  if (!upcoming.length) return '\n  ';
  return `
  <section class="next-episode">
    <div class="container">
      <div class="teaser-grid">${upcoming.map(teaserCard).join('')}
      </div>
    </div>
  </section>
  `;
}

// Starts hidden. main.js reveals it only while the newest "Watching" pick is
// recent, so months-old picks are never presented as current.
function watchingSection(watching) {
  const current = watching.filter(w => w.status === 'Watching');
  if (!current.length) return '\n  ';
  const newest = current.map(w => w.date).sort().pop();
  const column = name => {
    const items = current.filter(w => w.who === name).slice(0, 2);
    const cards = items.length
      ? items.map(w => watchCard(w, 'h3')).join('')
      : '\n        <p class="watch-empty">Nothing on rotation right now.</p>';
    return `
        <div class="watching-host-col">
          <div class="watching-host-label">
            <div class="watch-avatar watch-avatar--${name.toLowerCase()}" aria-hidden="true">${name.charAt(0)}</div>
            <span>${name}</span>
          </div>${cards}
        </div>`;
  };
  return `
  <section class="watching-preview" id="watchingPreview" data-newest="${escapeHtml(newest)}" hidden>
    <div class="container">
      <div class="section-header">
        <h2>Currently <em>Watching</em></h2>
        <a href="watching.html" class="link-arrow">All picks →</a>
      </div>
      <div class="watching-split">${column('Jess')}${column('Dima')}
      </div>
    </div>
  </section>
  `;
}

// Year buttons only make sense once the picks span two or more years.
function yearFilter(watching) {
  const years = [...new Set(watching.map(w => w.date.slice(0, 4)))].sort().reverse();
  if (years.length < 2) return '\n        ';
  const button = (value, label, active) =>
    `\n          <button class="watch-filter-btn${active ? ' active' : ''}" data-filter-year="${value}" aria-pressed="${active}">${label}</button>`;
  return `
        <div class="watch-filter-divider" aria-hidden="true"></div>
        <div class="watch-filter-group" role="group" aria-label="Filter by year">${button('all', 'All', true)}${years.map(y => button(escapeHtml(y), escapeHtml(y), false)).join('')}
        </div>
        `;
}

function episodeListJsonLd(episodes) {
  return jsonLd({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Couch Lobsters Episodes',
    url: `${SITE}/episodes`,
    numberOfItems: episodes.length,
    itemListElement: episodes.map((ep, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: ep.title,
      url: `${SITE}/episodes/${slug(ep)}`,
    })),
  });
}

// ── Episode pages ─────────────────────────────────────────────────────────────

// Nav and footer come from 404.html, the other page that uses root-absolute
// paths, so there is one copy of each to maintain.
function pageShell() {
  const html = read('404.html');
  const grab = (from, to) => {
    const start = html.indexOf(from);
    const end = html.indexOf(to, start);
    if (start < 0 || end < 0) throw new Error(`404.html: "${from}" section not found`);
    return html.slice(start, end + to.length);
  };
  return {
    assets: grab('<link rel="preload"', '<link rel="apple-touch-icon" href="/favicon.jpg">'),
    nav: grab('<!-- NAV -->', '</nav>').replace('<a href="/episodes.html">', '<a href="/episodes.html" class="active">'),
    footer: grab('<!-- FOOTER -->', '</footer>'),
  };
}

// The text is our own blurb if there is one, else the podcast host's description.
function episodePage(ep, newer, older, note, shell) {
  const url = `${SITE}/episodes/${slug(ep)}`;
  const title = escapeHtml(ep.title);
  const films = ep.films.join(' and ');
  const pageTitle = `${title} — Couch Lobsters`;
  const text = ep.blurb || note || `Join Jess & Dima as they discuss ${films}.`;
  const description = escapeHtml(clip(`Couch Lobsters podcast, episode ${ep.num}: ${films}. ${text.replace(/\s+/g, ' ')}`, 160));
  const shareText = escapeHtml(text.replace(/\s+/g, ' '));
  const image = escapeHtml(safeUrl(artworkSize(ep.artwork, 'big')));

  const graph = jsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'PodcastEpisode',
        '@id': `${url}#episode`,
        name: ep.title,
        url,
        episodeNumber: ep.num,
        datePublished: ep.date,
        timeRequired: isoDuration(ep.duration),
        image: artworkSize(ep.artwork, 'big'),
        description: text,
        about: ep.films.map(f => ({ '@type': 'CreativeWork', name: f.replace(/\s*\([^)]*\)$/, '') })),
        sameAs: [ep.spotifyUrl, ep.appleUrl].filter(u => isEpisodeLink(u) || /[?&]i=\d+/.test(u)),
        partOfSeries: { '@type': 'PodcastSeries', '@id': `${SITE}/#podcast`, name: 'Couch Lobsters', url: `${SITE}/` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Episodes', item: `${SITE}/episodes` },
          { '@type': 'ListItem', position: 3, name: ep.title, item: url },
        ],
      },
    ],
  });

  const paragraphs = text
    .split('\n\n').map(p => `\n          <p>${escapeHtml(p)}</p>`).join('');
  const heading = title.replace(' VS ', ' <em>VS</em> ');
  // Without a per-episode link the button opens the show, so say so.
  const spotifyLabel = isEpisodeLink(ep.spotifyUrl) ? 'Listen on Spotify' : 'Our show on Spotify';
  const neighbour = (other, label, cls) => other
    ? `\n        <a href="/episodes/${slug(other)}" class="episode-nav-link ${cls}"><span>${label}</span>${escapeHtml(other.title)}</a>` : '';

  return `<!DOCTYPE html>
<!-- Generated by .github/scripts/build_pages.js. Do not edit by hand. -->
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Couch Lobsters">
  <meta property="og:locale" content="en_AU">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${shareText}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1024">
  <meta property="og:image:height" content="1024">
  <meta property="og:image:alt" content="Episode artwork: ${title}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${pageTitle}">
  <meta name="twitter:description" content="${shareText}">
  <meta name="twitter:image" content="${image}">

  <!-- RSS Feed -->
  <link rel="alternate" type="application/rss+xml" title="Couch Lobsters Podcast" href="https://couch-lobsters.lepodcast.fr/rss">

  <!-- JSON-LD Structured Data -->
  ${graph}

  ${shell.assets}
</head>
<body>

  ${shell.nav}

  <main>
  <article class="episode-page">
    <div class="container">
      <a href="/episodes.html" class="link-arrow">← All episodes</a>
      <div class="episode-page-grid">
        <img class="episode-page-artwork" src="${escapeHtml(safeUrl(artworkSize(ep.artwork, 'medium')))}" alt="Episode artwork: ${title}" width="512" height="512" fetchpriority="high" data-fallback="${ARTWORK_FALLBACK}">
        <div class="episode-page-text">
          <p class="hero-label">Episode ${escapeHtml(ep.num)}</p>
          <h1 class="episode-page-title">${heading}</h1>
          <p class="episode-page-meta"><time datetime="${escapeHtml(ep.date)}">${escapeHtml(formatDate(ep.date))}</time> · ${escapeHtml(ep.duration)}</p>${paragraphs}
          <p class="hero-warning">⚠️ Full spoilers for ${escapeHtml(films)}</p>
          <div class="hero-cta">
            <a href="${escapeHtml(safeUrl(isEpisodeLink(ep.spotifyUrl) ? ep.spotifyUrl : SPOTIFY_SHOW))}" ${EXTERNAL} class="btn-platform btn-spotify">${ICON_SPOTIFY} ${spotifyLabel}</a>
            <a href="${escapeHtml(safeUrl(ep.appleUrl))}" ${EXTERNAL} class="btn-platform btn-apple">${ICON_APPLE} Apple Podcasts</a>
          </div>
          <p class="episode-page-also">Also on <a href="${DEEZER_SHOW}" ${EXTERNAL}>Deezer</a>. New here? <a href="/about.html">Meet Jess &amp; Dima</a>.</p>
        </div>
      </div>
      <nav class="episode-nav" aria-label="More episodes">${neighbour(older, '← Previous episode', 'episode-nav-link--older')}${neighbour(newer, 'Next episode →', 'episode-nav-link--newer')}
      </nav>
    </div>
  </article>
  </main>

  ${shell.footer}

  <script src="/main.js"></script>
</body>
</html>
`;
}

// ── Sitemap ───────────────────────────────────────────────────────────────────

const STATIC_PAGES = [
  // [path, file, changefreq, priority]
  ['/', 'index.html', 'monthly', '1.0'],
  ['/episodes', 'episodes.html', 'monthly', '0.9'],
  ['/watching', 'watching.html', 'weekly', '0.8'],
  ['/about', 'about.html', 'yearly', '0.7'],
];

// <lastmod> moves to today only for pages whose built content changed. For
// hand edits outside the markers (and about.html), update the date yourself.
function sitemap(outputs, episodes) {
  const old = new Map([...read('sitemap.xml')
    .matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m => [m[1], m[2]]));
  const today = new Date().toISOString().slice(0, 10);
  const entry = ([urlPath, file, freq, priority]) => {
    const loc = SITE + urlPath;
    const changed = outputs.has(file) && !sameOnDisk(file, outputs.get(file));
    const lastmod = changed ? today : (old.get(loc) || today);
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>
`;
  };
  const pages = STATIC_PAGES.concat(
    episodes.map(ep => [`/episodes/${slug(ep)}`, `episodes/${slug(ep)}.html`, 'yearly', '0.6']));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(entry).join('')}</urlset>
`;
}

// ── Build ─────────────────────────────────────────────────────────────────────

function sameOnDisk(file, content) {
  const full = path.join(root, file);
  return fs.existsSync(full) && fs.readFileSync(full, 'utf8') === content;
}

// Returns { outputs: Map(file → content), orphans: [file] } without writing.
function build() {
  const { EPISODES, UPCOMING_EPISODES } = loadData('episodes-data.js', ['EPISODES', 'UPCOMING_EPISODES']);
  const { WATCHING } = loadData('watching-data.js', ['WATCHING']);
  const notes = JSON.parse(read('episode-notes.json'));
  const outputs = new Map();

  let index = read('index.html');
  index = fill(index, 'latest', EPISODES.slice(0, 6).map(ep => episodeCard(ep, 'h3')).join('') + '\n        ');
  index = fill(index, 'teasers', teaserSection(UPCOMING_EPISODES));
  index = fill(index, 'watching', watchingSection(WATCHING));
  outputs.set('index.html', index);

  let episodes = read('episodes.html');
  episodes = fill(episodes, 'jsonld', `\n  ${episodeListJsonLd(EPISODES)}\n  `);
  episodes = fill(episodes, 'count', `${EPISODES.length} episodes`);
  episodes = fill(episodes, 'episodes', EPISODES.map((ep, i) => episodeCard(ep, 'h2', i === 0)).join('') + '\n        ');
  outputs.set('episodes.html', episodes);

  let watching = read('watching.html');
  watching = fill(watching, 'years', yearFilter(WATCHING));
  watching = fill(watching, 'count', `${WATCHING.length} ${WATCHING.length === 1 ? 'pick' : 'picks'}`);
  watching = fill(watching, 'picks', WATCHING.map(w => watchCard(w, 'h2')).join('') + '\n        ');
  outputs.set('watching.html', watching);

  const shell = pageShell();
  EPISODES.forEach((ep, i) => {
    outputs.set(`episodes/${slug(ep)}.html`,
      episodePage(ep, EPISODES[i - 1], EPISODES[i + 1], notes[ep.num], shell));
  });

  outputs.set('sitemap.xml', sitemap(outputs, EPISODES));

  const dir = path.join(root, 'episodes');
  const orphans = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .map(f => `episodes/${f}`)
    .filter(f => f.endsWith('.html') && !outputs.has(f));

  return { outputs, orphans };
}

// Files that a build would change or delete.
function staleFiles() {
  const { outputs, orphans } = build();
  return [...outputs].filter(([file, content]) => !sameOnDisk(file, content)).map(([file]) => file).concat(orphans);
}

module.exports = { staleFiles };

if (require.main === module) {
  if (process.argv.includes('--check')) {
    const stale = staleFiles();
    if (stale.length) {
      console.error(`Out of date: ${stale.join(', ')}\nRun: node .github/scripts/build_pages.js`);
      process.exit(1);
    }
    console.log('Pages are up to date.');
  } else {
    const { outputs, orphans } = build();
    fs.mkdirSync(path.join(root, 'episodes'), { recursive: true });
    let written = 0;
    for (const [file, content] of outputs) {
      if (sameOnDisk(file, content)) continue;
      fs.writeFileSync(path.join(root, file), content);
      written++;
    }
    orphans.forEach(f => fs.unlinkSync(path.join(root, f)));
    console.log(`Built ${outputs.size} files: ${written} changed, ${orphans.length} removed.`);
  }
}
