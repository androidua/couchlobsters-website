#!/usr/bin/env python3
"""
Convert the Google Sheet's CSV export into watching-data.js.

Usage: sync_watching.py <csv file>

Stops with an error, leaving watching-data.js untouched, when the Sheet looks
wrong: a column is missing, it is empty, or most of the picks have vanished.
Set ALLOW_FEWER=true (a tick box on the manual run) after a deliberate clear-out.
validate.js then checks each row, so a typo in one is reported by name.
"""

import csv
import json
import os
import re
import sys

DATA_FILE = 'watching-data.js'
COLUMNS   = ['title', 'who', 'type', 'status', 'date', 'notes']

# Forgive capitalisation ("jess", "watched"); anything else goes to validate.js.
CANONICAL = {v.lower(): v for v in ['Jess', 'Dima', 'Watching', 'Watched', 'Want to Watch']}


def read_rows(path):
    with open(path, newline='', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        reader.fieldnames = [(h or '').strip().lower() for h in (reader.fieldnames or [])]
        missing = [c for c in COLUMNS if c not in reader.fieldnames]
        if missing:
            sys.exit(f'The Sheet is missing column(s) {missing}. Was it unpublished, or a '
                     f'heading renamed? Leaving {DATA_FILE} as it was.')
        rows = []
        for raw in reader:
            row = {c: (raw.get(c) or '').strip() for c in COLUMNS}
            if not row['title']:
                continue   # blank line in the Sheet
            for c in ('who', 'status'):
                row[c] = CANONICAL.get(row[c].lower(), row[c])
            rows.append(row)
    return rows


def current_count():
    with open(DATA_FILE, encoding='utf-8') as f:
        return len(re.findall(r'^\s*\{"title"', f.read(), re.M))


def main():
    rows = read_rows(sys.argv[1])
    if not rows:
        sys.exit(f'The Sheet returned 0 picks. Leaving {DATA_FILE} as it was.')

    before = current_count()
    if len(rows) < before / 2 and os.environ.get('ALLOW_FEWER') != 'true':
        sys.exit(f'The Sheet has {len(rows)} picks but the site has {before}. If that is '
                 f'deliberate, run this workflow by hand with "Allow fewer picks" ticked.')

    # No timestamp, so the file only changes when the data does.
    lines = ',\n'.join(f'  {json.dumps(r, ensure_ascii=False)}' for r in rows)
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        f.write('// Auto-generated from Google Sheets — do not edit manually.\n'
                '// To update: edit the Google Sheet; GitHub Actions syncs it every 6 hours.\n'
                f'var WATCHING = [\n{lines}\n];\n')
    print(f'Wrote {len(rows)} picks to {DATA_FILE}')


if __name__ == '__main__':
    main()
