// ============================================
// COUCH LOBSTERS — Main JS
// ============================================

// Nav mobile toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle && navLinks) {
  const setNavOpen = (open) => {
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  };
  navToggle.setAttribute('aria-expanded', 'false');

  navToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setNavOpen(!navLinks.classList.contains('open'));
  });

  // Close nav when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setNavOpen(false));
  });

  // Escape closes the menu and puts focus back on the button
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setNavOpen(false);
      navToggle.focus();
    }
  });

  // Close nav when clicking outside
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      setNavOpen(false);
    }
  });
}

// Attach error-fallback listeners to all [data-fallback] images in a container.
// Using addEventListener (not onerror="...") keeps us CSP-compliant — inline
// event handler attributes are treated as unsafe-inline by script-src.
// data-fallback="" or "remove" → remove the img element (e.g. teaser posters)
// data-fallback="<url>"       → replace src with that URL (e.g. episode artwork)
function attachImageFallbacks(container) {
  container.querySelectorAll('img[data-fallback]').forEach(function(img) {
    function applyFallback() {
      const fb = img.dataset.fallback;
      if (!fb || fb === 'remove') {
        img.remove();
      } else {
        img.addEventListener('error', function() { img.remove(); }, { once: true });
        img.src = fb;
      }
    }
    // Handle images that already failed before this listener was attached
    if (img.complete && !img.naturalWidth && img.getAttribute('src')) {
      applyFallback();
      return;
    }
    img.addEventListener('error', function onErr() {
      img.removeEventListener('error', onErr);
      applyFallback();
    }, { once: true });
  });
}

attachImageFallbacks(document);


// ============================================
// WHAT WE'RE WATCHING
// ============================================
// The cards are already in the HTML (see .github/scripts/build_pages.js);
// this only shows and hides them.

// ── Homepage: show "Currently Watching" only while the picks are recent ──────
const WATCHING_MAX_AGE_DAYS = 90;
const watchingPreview = document.getElementById('watchingPreview');
if (watchingPreview) {
  // data-newest is "YYYY-MM"; count from the end of that month
  const [year, month] = watchingPreview.dataset.newest.split('-').map(Number);
  const ageDays = (Date.now() - new Date(year, month, 1)) / 86400000;
  watchingPreview.hidden = !(ageDays <= WATCHING_MAX_AGE_DAYS);
}

// ── Full watching page: filters ──────────────────────────────────────────────
const watchGrid = document.getElementById('watchGrid');
if (watchGrid) {
  const cards = [...watchGrid.querySelectorAll('.watch-card')];
  const active = { status: 'all', who: 'all', year: 'all' };

  const applyFilters = () => {
    let shown = 0;
    cards.forEach(card => {
      const match = Object.keys(active).every(k => active[k] === 'all' || card.dataset[k] === active[k]);
      card.hidden = !match;
      if (match) shown++;
    });
    document.getElementById('watchCount').textContent = `${shown} ${shown === 1 ? 'pick' : 'picks'}`;
    document.getElementById('watchEmpty').hidden = shown > 0;
  };

  // Each button group filters on one card attribute
  const groups = { filterStatus: 'status', filterPerson: 'who', filterYear: 'year' };
  Object.entries(groups).forEach(([dataKey, field]) => {
    const buttons = [...document.querySelectorAll('.watch-filter-btn')].filter(b => dataKey in b.dataset);
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        active[field] = btn.dataset[dataKey];
        buttons.forEach(b => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        applyFilters();
      });
    });
  });
}
