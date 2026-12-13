#!/usr/bin/env python3
"""
Sync new episodes from the Couch Lobsters RSS feed into episodes-data.js.

Runs daily via GitHub Actions. If new episodes are found (by itunes:episode
number), they are prepended to the EPISODES array in episodes-data.js. Episode
descriptions are copied to episode-notes.json on every run, so editing one in
the podcast host updates its page. build_pages.js then rebuilds the HTML.

A feed that would silently lose an episode (empty, missing or repeated episode
numbers) stops the run with an error before anything is written.

Per-episode Apple Podcasts URLs are filled automatically from the iTunes
Lookup API. Apple can take a day or two to index a new episode, so any entry
still carrying the Apple show URL is retried on every run until it resolves.
Spotify per-episode URLs are not available without authenticated API access,
so new episodes default to the show URL — the follow-up GitHub issue (opened
by the workflow) reminds us to paste the real link.

Sets the step output `new_episodes` (count) so the workflow can tell a new
episode apart from an Apple-link backfill.
"""

import html
import json
import os
import re
import time
import requests
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

RSS_URL       = 'https://couch-lobsters.lepodcast.fr/rss'
ITUNES_LOOKUP = 'https://itunes.apple.com/lookup?id=1681472927&entity=podcastEpisode&limit=200'
DATA_FILE     = 'episodes-data.js'
NOTES_FILE    = 'episode-notes.json'
ITUNES_NS     = 'http://www.itunes.com/dtds/podcast-1.0.dtd'

SPOTIFY_SHOW_URL = 'https://open.spotify.com/show/6KbzgmH3YRS2mc0cbjd82y'
APPLE_SHOW_URL   = 'https://podcasts.apple.com/au/podcast/couch-lobsters/id1681472927'


def js_escape(s):
    """Escape a string for embedding inside a double-quoted JS string literal."""
    return s.replace('\\', '\\\\').replace('"', '\\"')


def js_unescape(s):
    """Inverse of js_escape()."""
    return re.sub(r'\\(.)', r'\1', s)


def set_output(name, value):
    """Expose a step output to later workflow steps (no-op when run locally)."""
    path = os.environ.get('GITHUB_OUTPUT')
    if path:
        with open(path, 'a') as f:
            f.write(f'{name}={value}\n')


def norm_title(t):
    return re.sub(r'\s+', ' ', t.lower().strip())


def parse_duration(raw):
    """Convert '1:23:45', '83:45', or '5025' (seconds) → '1h 23m'."""
    if not raw:
        return ''
    raw = raw.strip()
    parts = raw.split(':')
    try:
        if len(parts) == 3:
            h, m = int(parts[0]), int(parts[1])
        elif len(parts) == 2:
            total_m = int(parts[0])
            h, m = divmod(total_m, 60)
        elif raw.isdigit():
            secs = int(raw)
            h, m = divmod(secs // 60, 60)
        else:
            return raw
    except ValueError:
        return raw
    return f'{h}h {m:02d}m' if h else f'{m}m'


def get_text(el, tag, ns=None):
    key = f'{{{ns}}}{tag}' if ns else tag
    found = el.find(key)
    return found.text.strip() if found is not None and found.text else None


def get_attr(el, tag, attr, ns=None):
    key = f'{{{ns}}}{tag}' if ns else tag
    found = el.find(key)
    return found.get(attr, '').strip() if found is not None else ''


def fetch_apple_urls():
    """Return (by_date, by_title) maps → per-episode Apple Podcasts URLs."""
    try:
        resp = requests.get(ITUNES_LOOKUP, timeout=20)
        resp.raise_for_status()
        results = resp.json().get('results', [])
    except Exception as exc:
        print(f'  ⚠ iTunes lookup failed ({exc}) — new episodes get the show URL.')
        return {}, {}

    by_date, by_title = {}, {}
    for r in results:
        if r.get('kind') != 'podcast-episode':
            continue
        url = r.get('trackViewUrl', '')
        if not url:
            continue
        url = url.replace('podcasts.apple.com/us/', 'podcasts.apple.com/au/')
        url = re.sub(r'&uo=\d+$', '', url)
        by_date[r.get('releaseDate', '')[:10]] = url
        by_title[norm_title(r.get('trackName', ''))] = url
    return by_date, by_title


# The podcast host occasionally answers with a brief server error (HTTP 5xx) or
# drops the connection. Retrying a few times rides out those blips instead of
# failing the whole daily run (this happened on 2026-12-11 with a one-off 500).
RSS_ATTEMPTS = 4
RSS_BACKOFF  = [15, 45, 90]   # seconds to wait before attempts 2, 3 and 4


def get_rss_response():
    """GET the RSS feed, retrying on server errors and network failures."""
    for attempt in range(1, RSS_ATTEMPTS + 1):
        try:
            resp = requests.get(RSS_URL, timeout=20)
            # 4xx means the request itself is wrong (e.g. the feed moved), so
            # retrying won't help: let raise_for_status() fail straight away.
            if resp.status_code < 500:
                resp.raise_for_status()
                return resp
            problem = f'HTTP {resp.status_code}'
        except (requests.ConnectionError, requests.Timeout) as exc:
            problem = type(exc).__name__

        if attempt == RSS_ATTEMPTS:
            raise RuntimeError(
                f'RSS feed still failing after {RSS_ATTEMPTS} attempts '
                f'(last error: {problem}) — the podcast host may be down.'
            )
        wait = RSS_BACKOFF[attempt - 1]
        print(f'  ⚠ RSS fetch attempt {attempt} failed ({problem}); retrying in {wait}s …')
        time.sleep(wait)


def split_films(title):
    """'A (2001) VS B (2012)' → both films. Accepts a lone lowercase 'vs' too,
    but prefers ' VS ' so 'Tucker and Dale vs Evil VS BEEF' splits correctly."""
    if ' VS ' in title:
        return [f.strip() for f in title.split(' VS ')]
    parts = re.split(r'\s+vs\.?\s+', title, flags=re.I)
    return parts if len(parts) == 2 else [title]


# Sign-off lines repeated in the descriptions; the site has its own links.
BOILERPLATE = re.compile(
    r'^(follow us|you can find us on|thank you for listening|ps: we no longer have)', re.I)


def clean_description(raw):
    """RSS description HTML → plain text, with a blank line between paragraphs."""
    text  = re.sub(r'</p>|<br\s*/?>', '\n', raw or '', flags=re.I)
    text  = html.unescape(re.sub(r'<[^>]+>', '', text))
    lines = [re.sub(r'\s+([.,!?])', r'\1', re.sub(r'\s+', ' ', l)).strip() for l in text.split('\n')]
    return '\n\n'.join(l for l in lines if l and not BOILERPLATE.match(l))


def check_feed(episodes, unnumbered, known):
    """Stop the run if the feed would make us miss an episode without noticing."""
    nums     = [ep['num'] for ep in episodes]
    problems = [f'"{t}" has no episode number. Add one in the podcast host.' for t in unnumbered]
    problems += [f'Episode number {n} is used more than once.' for n in sorted(set(nums)) if nums.count(n) > 1]
    if max(known) not in nums:
        problems.append(f'Episode {max(known)} is on the site but not in the feed '
                        f'({len(nums)} episodes found). Is the feed empty or moved?')
    expected = max(known) + 1
    for n in sorted(n for n in set(nums) if n > max(known)):
        if n != expected:
            problems.append(f'New episode is numbered {n}, expected {expected}. If that is right, '
                            f'add it to {DATA_FILE} by hand.')
            break
        expected += 1
    if problems:
        raise SystemExit('RSS feed problem, nothing was changed:\n  - ' + '\n  - '.join(problems))


def fetch_rss():
    """Return (numbered episodes, titles of full episodes with no number)."""
    resp = get_rss_response()
    root = ET.fromstring(resp.content)
    episodes, unnumbered = [], []

    for item in root.find('channel').findall('item'):
        title    = re.sub(r'\s+', ' ', get_text(item, 'title') or '')
        pub_date = get_text(item, 'pubDate') or ''
        num_str  = get_text(item, 'episode', ITUNES_NS)
        duration = parse_duration(get_text(item, 'duration', ITUNES_NS))
        artwork  = get_attr(item, 'image', 'href', ITUNES_NS)

        try:
            date = parsedate_to_datetime(pub_date).strftime('%Y-%m-%d')
        except Exception:
            date = ''

        if not num_str or not num_str.isdigit():
            kind = get_text(item, 'episodeType', ITUNES_NS) or 'full'
            if kind == 'full':
                unnumbered.append(title)
            else:
                print(f'  Skipping {kind} "{title}" — no episode number.')
            continue

        episodes.append({
            'num':      int(num_str),
            'title':    title,
            'date':     date,
            'duration': duration,
            'artwork':  artwork,
            'films':    split_films(title),
            'notes':    clean_description(get_text(item, 'description')),
        })

    return episodes, unnumbered


def existing_nums():
    with open(DATA_FILE) as f:
        content = f.read()
    return {int(m) for m in re.findall(r'\bnum:\s*(\d+)', content)}


def format_entry(ep, apple_by_date, apple_by_title):
    apple_url = (
        apple_by_date.get(ep['date'])
        or apple_by_title.get(norm_title(ep['title']))
        or APPLE_SHOW_URL
    )
    films = ', '.join(f'"{js_escape(f)}"' for f in ep['films'])
    return (
        f'  {{\n'
        f'    num: {ep["num"]},\n'
        f'    title: "{js_escape(ep["title"])}",\n'
        f'    date: "{ep["date"]}",\n'
        f'    duration: "{js_escape(ep["duration"])}",\n'
        f'    artwork: "{js_escape(ep["artwork"])}",\n'
        f'    spotifyUrl: "{SPOTIFY_SHOW_URL}",\n'
        f'    appleUrl: "{js_escape(apple_url)}",\n'
        f'    films: [{films}]\n'
        f'  }}'
    )


def backfill_apple_urls(content, apple_by_date, apple_by_title):
    """Swap the Apple show-URL stopgap for per-episode links that have since
    appeared in the iTunes index. Returns (content, number_filled)."""
    stopgap = f'appleUrl: "{APPLE_SHOW_URL}"'
    lines   = content.split('\n')
    title = date = None
    filled = 0
    for i, line in enumerate(lines):
        if line.strip() == '{':
            title = date = None
        m = re.match(r'\s*title:\s*"((?:[^"\\]|\\.)*)"', line)
        if m:
            title = js_unescape(m.group(1))
        m = re.match(r'\s*date:\s*"([^"]*)"', line)
        if m:
            date = m.group(1)
        if stopgap in line:
            url = apple_by_date.get(date) or apple_by_title.get(norm_title(title or ''))
            if url:
                lines[i] = line.replace(APPLE_SHOW_URL, js_escape(url))
                filled += 1
    return '\n'.join(lines), filled


def write_notes(episodes):
    """Refresh episode-notes.json; returns True if any description changed."""
    with open(NOTES_FILE, encoding='utf-8') as f:
        old = json.load(f)
    new = dict(old)   # keep notes for episodes that have dropped off the feed
    new.update({str(ep['num']): ep['notes'] for ep in episodes if ep['notes']})
    if new == old:
        return False
    ordered = dict(sorted(new.items(), key=lambda kv: -int(kv[0])))
    with open(NOTES_FILE, 'w', encoding='utf-8') as f:
        json.dump(ordered, f, ensure_ascii=False, indent=2)
        f.write('\n')
    return True


def main():
    print(f'Fetching {RSS_URL} …')
    rss, unnumbered = fetch_rss()
    known   = existing_nums()
    check_feed(rss, unnumbered, known)
    new_eps = sorted(
        [ep for ep in rss if ep['num'] not in known],
        key=lambda e: e['num'],
        reverse=True   # newest first → prepend in correct order
    )

    set_output('new_episodes', len(new_eps))

    if write_notes(rss):
        print(f'✓ Episode descriptions updated in {NOTES_FILE}.')

    with open(DATA_FILE) as f:
        content = f.read()
    stopgaps = content.count(f'appleUrl: "{APPLE_SHOW_URL}"')

    if not new_eps and not stopgaps:
        print('No new episodes found.')
        return

    apple_by_date, apple_by_title = fetch_apple_urls()

    if new_eps:
        print(f'New episode(s) detected: {[ep["num"] for ep in new_eps]}')
        marker  = 'const EPISODES = ['
        pos     = content.index(marker) + len(marker)
        entries = ',\n'.join(format_entry(ep, apple_by_date, apple_by_title) for ep in new_eps)
        content = content[:pos] + '\n' + entries + ',\n' + content[pos:]

    content, filled = backfill_apple_urls(content, apple_by_date, apple_by_title)

    with open(DATA_FILE, 'w') as f:
        f.write(content)

    if new_eps:
        print(f'✓ Added {len(new_eps)} episode(s) to {DATA_FILE}.')
        print('  ⚠ Spotify links default to the show URL — paste per-episode links when available.')
    if filled:
        print(f'✓ Backfilled {filled} per-episode Apple Podcasts link(s).')
    remaining = content.count(f'appleUrl: "{APPLE_SHOW_URL}"')
    if remaining:
        print(f'  ⚠ {remaining} episode(s) still on the Apple show URL — will retry next run.')


if __name__ == '__main__':
    main()
