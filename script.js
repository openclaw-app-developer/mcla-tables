/* =========================================================
 * Mcla Tables — mock catalog + category filter + image fallback
 *
 * The catalog is generated client-side from a seeded RNG so the
 * same assortment is shown on every reload. (See `CATALOG_SEED`.)
 * Prices are formatted in the Indian lakh grouping (e.g. ₹1,85,000).
 * Photos are hot-linked from Unsplash; if any fail, a styled
 * `◆` placeholder takes its place.
 * ========================================================= */
(() => {
  'use strict';

  // --- Catalog data --------------------------------------------------

  // Curated Unsplash photo IDs per category. Each pool is hand-picked
  // for visual coherence (tables, wood, neutral light). When a photo
  // 404s, the onerror handler swaps in a styled fallback.
  const PHOTO_POOLS = {
    dining: [
      '1617806118233-18e1de247200',
      '1577140917170-285929fb55b7',
      '1592078615290-033ee584e267',
      '1615874959474-d609969a20ed',
      '1538688525198-9b88f6f53126',
      '1604578762246-41134e37f9cc',
    ],
    coffee: [
      '1567538096630-e0c55bd6374c',
      '1505691938895-1758d7feb511',
      '1581539250439-c96689b516dd',
      '1554995207-c18c203602cb',
      '1499933374294-4584851497cc',
      '1567016526105-22da7c13161a',
    ],
    side: [
      '1499933374294-4584851497cc',
      '1567016526105-22da7c13161a',
      '1631679706909-1844bbd07221',
      '1555041469-a586c61ea9bc',
      '1505691938895-1758d7feb511',
    ],
    console: [
      '1555041469-a586c61ea9bc',
      '1616137422495-1e9e46e2aa77',
      '1538688525198-9b88f6f53126',
      '1604578762246-41134e37f9cc',
      '1577140917170-285929fb55b7',
    ],
    study: [
      '1518455027359-f3f8164ba6bd',
      '1593062096033-9a26b09da705',
      '1486946255434-2466348c2166',
      '1615874959474-d609969a20ed',
      '1530018607912-eff2daa1bac4',
    ],
    bar: [
      '1530018607912-eff2daa1bac4',
      '1604578762246-41134e37f9cc',
      '1565891741441-64926e441838',
      '1577140917170-285929fb55b7',
      '1555041469-a586c61ea9bc',
    ],
    outdoor: [
      '1600585152220-90363fe7e115',
      '1551516114-eb96f38b5b56',
      '1600210492493-0946911123ea',
      '1565891741441-64926e441838',
      '1554995207-c18c203602cb',
    ],
  };

  const NAME_BASES = {
    dining:  ['Harvest', 'Konkan', 'Vindhya', 'Auroville', 'Sahyadri', 'Mysore', 'Nilgiri', 'Kerala', 'Malabar', 'Bengal'],
    coffee:  ['Drift', 'Tatva', 'Hearth', 'Chai', 'Saaral', 'Nimbus', 'Belfry', 'Riva', 'Dhool', 'Bansuri'],
    side:    ['Maya', 'Aks', 'Lumen', 'Bijli', 'Bunta', 'Pari', 'Mini', 'Tuk', 'Lori', 'Chit'],
    console: ['Portico', 'Verandah', 'Angan', 'Atrium', 'Darbari', 'Aangan', 'Pavilion', 'Baithak', 'Khidki', 'Otla'],
    study:   ['Vyasa', 'Pathshala', 'Mehak', 'Likha', 'Karigar', 'Prana', 'Antar', 'Drishti', 'Varta', 'Soch'],
    bar:     ['Counter', 'Tasveer', 'Mezze', 'Jugaad', 'Sufi', 'Backbar', 'Steeple', 'Taqseem', 'Ruh', 'Pivotal'],
    outdoor: ['Courtyard', 'Veranda', 'Patang', 'Baag', 'Mor', 'Sukoon', 'Patio', 'Pondside', 'Tanka', 'Sukha'],
  };

  const SUFFIX = {
    dining:  'Dining Table',
    coffee:  'Coffee Table',
    side:    'Side Table',
    console: 'Console',
    study:   'Writing Desk',
    bar:     'Bar Counter',
    outdoor: 'Outdoor Table',
  };

  const MATERIALS = [
    'Solid Sheesham', 'Reclaimed Teak', 'Mango Wood', 'Solid Oak',
    'White-washed Pine', 'Walnut & Brass', 'Smoked Acacia', 'Honey Teak',
    'Iron + Reclaimed Pine', 'Stone & Mango',
  ];

  const FINISHES = [
    'Natural oil', 'Matte lacquer', 'Hand-rubbed wax',
    'Smoked + oil', 'White-wash', 'Two-tone', 'Raw + beeswax',
  ];

  // Per-category INR price ranges. Keep them realistic for the Indian market.
  const PRICE_RANGES = {
    dining:  [22500, 92500],
    coffee:  [6500,  28500],
    side:    [4250,  14500],
    console: [14500, 56000],
    study:   [9500,  42500],
    bar:     [24500, 78000],
    outdoor: [16500, 64000],
  };

  const CATEGORIES = Object.keys(PRICE_RANGES);

  // --- Seeded RNG (mulberry32) ---------------------------------------
  function mulberry32(seed) {
    let s = seed >>> 0;
    return function rand() {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const randInt = (rng, min, max) => Math.floor(rng() * (max - min + 1)) + min;

  // --- INR formatting (lakh grouping) --------------------------------
  // e.g. 185000 -> "₹1,85,000"
  function formatINR(value) {
    const s = String(Math.round(value));
    if (s.length <= 3) return '₹' + s;
    const last3 = s.slice(-3);
    const rest  = s.slice(0, -3);
    const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return '₹' + grouped + ',' + last3;
  }

  // --- Build the catalog ---------------------------------------------
  // Seed = 0x4D434C41 (ASCII "MCLA") so the assortment is stable.
  const CATALOG_SEED = 0x4D434C41;
  function buildCatalog() {
    const rng = mulberry32(CATALOG_SEED);
    const products = [];
    let n = 1;
    for (const cat of CATEGORIES) {
      const count = randInt(rng, 2, 4);
      const used = new Set();
      for (let i = 0; i < count; i++) {
        let base;
        do { base = pick(rng, NAME_BASES[cat]); } while (used.has(base));
        used.add(base);

        const [pmin, pmax] = PRICE_RANGES[cat];
        const price = randInt(rng, pmin, pmax);
        const hasSale = rng() < 0.4;
        const originalPrice = hasSale
          ? Math.round(price * (1 + 0.1 + rng() * 0.25))
          : null;
        const inStock = rng() > 0.12;
        const photoId = pick(rng, PHOTO_POOLS[cat]);

        products.push({
          id: 'MT-' + String(n++).padStart(3, '0'),
          name: `${base} ${SUFFIX[cat]}`,
          category: cat,
          categoryLabel: cat[0].toUpperCase() + cat.slice(1),
          material: pick(rng, MATERIALS),
          finish: pick(rng, FINISHES),
          price,
          originalPrice,
          image: `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=640&h=480&q=70`,
          rating: (3.8 + rng() * 1.2).toFixed(1),
          reviews: randInt(rng, 12, 280),
          inStock,
        });
      }
    }
    return products;
  }

  // --- Card template --------------------------------------------------
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }
  function cardHTML(p) {
    const imgAlt = `${p.name} — ${p.material.toLowerCase()} ${p.categoryLabel.toLowerCase()}`;
    const price = formatINR(p.price);
    const was = p.originalPrice ? `<s>${formatINR(p.originalPrice)}</s>` : '';
    const saleBadge = p.originalPrice ? `<span class="badge badge-sale">Sale</span>` : '';
    const outBadge  = !p.inStock   ? `<span class="badge badge-out">Sold out</span>` : '';
    return `
      <article class="card" data-category="${p.category}">
        <div class="card-img">
          <img src="${p.image}" alt="${escapeHTML(imgAlt)}" width="640" height="480" loading="lazy" decoding="async">
        </div>
        <div class="card-body">
          <p class="card-tag">${p.categoryLabel} · ${p.id}</p>
          <h3 class="card-name">${escapeHTML(p.name)}</h3>
          <p class="card-material">${escapeHTML(p.material)} · ${escapeHTML(p.finish)}</p>
          <p class="card-rating" aria-label="Rated ${p.rating} out of 5 from ${p.reviews} reviews">
            <span class="star" aria-hidden="true">★</span>
            <span>${p.rating}</span>
            <span>·</span>
            <span>${p.reviews} reviews</span>
          </p>
          <div class="card-price">
            <strong>${price}</strong> ${was} ${saleBadge} ${outBadge}
          </div>
        </div>
      </article>
    `;
  }

  // --- Render + filters ----------------------------------------------
  function renderGrid(products, filter = 'all') {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    const visible = filter === 'all'
      ? products
      : products.filter(p => p.category === filter);
    if (visible.length === 0) {
      grid.innerHTML = `<p style="grid-column:1/-1;color:var(--ink-soft);padding:40px 0;text-align:center;">No pieces in this category yet — more coming soon.</p>`;
    } else {
      grid.innerHTML = visible.map(cardHTML).join('');
    }
    // Image fallback: swap a broken Unsplash image for a styled placeholder.
    grid.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', () => {
        const fallback = document.createElement('div');
        fallback.className = 'card-img-fallback';
        fallback.setAttribute('aria-label', 'Image unavailable');
        fallback.textContent = '◆';
        img.replaceWith(fallback);
      }, { once: true });
    });
    // Announce result count to screen readers
    const status = document.querySelector('.filter-status');
    if (status) {
      status.textContent = `Showing ${visible.length} ${visible.length === 1 ? 'piece' : 'pieces'}.`;
    }
  }

  function wireFilters(products) {
    const bar = document.querySelector('.filter-bar');
    if (!bar) return;
    bar.addEventListener('click', e => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      bar.querySelectorAll('.chip').forEach(c => {
        c.classList.remove('is-active');
        c.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderGrid(products, btn.dataset.filter);
    });
  }

  // --- Init -----------------------------------------------------------
  const catalog = buildCatalog();
  renderGrid(catalog);
  wireFilters(catalog);
})();
