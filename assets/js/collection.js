/*
 * AB Liquor Outlet (ABLO) — collection page (collections/*.html).
 * Banner, "Shop By … Types" carousel, filter drawer, sort, product grid with Load More.
 * Filters live in the URL (?type=Soju&brand=Jinro&price=0-10&sort=price-asc&q=peach),
 * so menu links and shared links open the page already filtered.
 *
 * Edit COLLS below to change a page's title, which products it shows, or its type tiles.
 */
(function (WC) {
  'use strict';
  WC.pages = WC.pages || {};

  var PAGE_SIZE = 24;
  var CAT = { soju: 'Soju', whisky: 'Whisky', rum: 'Rum', gin: 'Gin', wine: 'Wine', champagne: 'Sparkling', beer: 'Beer' };
  var PRICES = [['0-10', 'Under $10'], ['10-25', '$10 – $25'], ['25-50', '$25 – $50'], ['50-', '$50 & over']];
  var SORTS = [['best', 'Best selling'], ['newest', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name-asc', 'Name: A-Z'], ['name-desc', 'Name: Z-A']];
  var FACETS = [
    ['type', 'Type'], ['category', 'Category'], ['price', 'Price'], ['sale', 'On Sale'], ['brand', 'Brand'],
    ['country', 'Country'], ['region', 'Region'], ['size', 'Size'], ['stock', 'Availability']
  ];

  function inColl(h) { return function (p) { return (p.collections || []).indexOf(h) > -1; }; }
  // tile: [name, [cutout ids], [gradient from, to], url params on this page or another collection]
  var COLLS = {
    all: { title: 'Shop All', nav: '', match: function () { return true; }, tilesTitle: 'Shop By Category', tilesSub: 'Explore products from every category', tiles: [
      ['Soju', ['jinro-is-back-soju', 'jinro-strawberry-soju', 'jinro-chamisul-fresh-soju'], ['#1F6B45', '#08261A'], { to: 'soju' }],
      ['Whisky', ['latitude-55-canadian-whisky', 'broken-oak-cinnamon-whisky', 'broken-oak-cinnamon-whisky'], ['#7A4A14', '#1E1005'], { to: 'whisky' }],
      ['Wine', ['escorihuela-1884-limited-production-malbec', 'escorihuela-1884-cabernet-sauvignon', 'escorihuela-1884-cabernet-sauvignon'], ['#5E1020', '#1A050A'], { to: 'wine' }],
      ['Sparkling', ['gigglewater-prosecco', 'gigglewater-prosecco-rose', 'gigglewater-prosecco-rose'], ['#7A3448', '#200A12'], { to: 'champagne' }],
      ['Spirits', ['latitude-55-northern-hare-gin', 'latitude-55-kakwa-rum', 'broken-oak-northern-gold-rum'], ['#1D3150', '#08101C'], { to: 'spirits' }],
      ['Beer', ['bow-river-gingerbread-lager', 'leviathan-imperial-stout', 'non-alcoholic-smooth-ipa'], ['#123247', '#06121A'], { to: 'beer' }],
      ['Gift Ideas', ['latitude-55-kakwa-rum', 'gigglewater-prosecco-rose', 'latitude-55-canadian-whisky'], ['#6B2436', '#22080F'], { to: 'gifts' }],
      ['Special Offers', ['jinro-24-soju', 'broken-oak-cinnamon-whisky', 'gigglewater-prosecco'], ['#8A1A26', '#2A060B'], { to: 'offers' }]
    ] },
    soju: { title: 'Soju', nav: 'soju', match: function (p) { return p.category === 'soju'; }, tiles: [
      ['Classic Soju', ['jinro-chamisul-fresh-soju', 'jinro-is-back-soju', 'jinro-chamisul-original-soju'], ['#1F6B45', '#08261A'], { type: 'Soju' }],
      ['Flavoured Soju', ['jinro-strawberry-soju', 'jinro-green-grape-soju', 'jinro-grapefruit-soju'], ['#7A2A3A', '#22080F'], { type: 'Flavoured Soju' }],
      ['Jinro', ['jinro-is-back-soju', 'jinro-24-soju', 'jinro-chamisul-fresh-soju'], ['#1F4A6B', '#071522'], { brand: 'Jinro' }],
      ['Lotte', ['lotte-saero-zero-sugar-soju', 'lotte-saero-apricot-soju', 'lotte-saero-apricot-soju'], ['#7A3A2A', '#1E0D08'], { brand: 'Lotte' }],
      ['Hallasan', ['hallasan-pineapple-soju', 'hallasan-lychee-soju', 'hallasan-lychee-soju'], ['#5A5A1E', '#1A1A06'], { brand: 'Hallasan' }],
      ['Zero Sugar', ['jinro-is-back-zero-sugar-soju', 'lotte-saero-zero-sugar-soju', 'lotte-saero-zero-sugar-soju'], ['#2A5A6B', '#081A22'], { q: 'zero' }]
    ] },
    wine: { title: 'Wine', nav: 'wine', match: function (p) { return p.category === 'wine' || p.category === 'champagne'; }, tiles: [
      ['Red Wine', ['escorihuela-1884-limited-production-malbec', 'escorihuela-1884-cabernet-sauvignon', 'escorihuela-1884-cabernet-sauvignon'], ['#5E1020', '#1A050A'], { type: 'Red Wine' }],
      ['Sparkling Wine', ['gigglewater-prosecco', 'gigglewater-prosecco-rose', 'gigglewater-prosecco-rose'], ['#5A6A3A', '#18200E'], { type: 'Prosecco' }],
      ['Rosé Bubbles', ['gigglewater-prosecco-rose', 'gigglewater-prosecco', 'gigglewater-prosecco'], ['#7A3448', '#200A12'], { type: 'Prosecco Rosé' }],
      ['Argentina', ['escorihuela-1884-cabernet-sauvignon', 'escorihuela-1884-limited-production-malbec', 'escorihuela-1884-limited-production-malbec'], ['#4A2A5E', '#140A1A'], { country: 'Argentina' }],
      ['Italy', ['gigglewater-prosecco', 'gigglewater-prosecco-rose', 'gigglewater-prosecco-rose'], ['#1F5A45', '#081E16'], { country: 'Italy' }]
    ] },
    whisky: { title: 'Whisky', nav: 'whisky', match: function (p) { return p.category === 'whisky'; }, tiles: [
      ['Canadian Whisky', ['latitude-55-canadian-whisky', 'broken-oak-cinnamon-whisky', 'broken-oak-cinnamon-whisky'], ['#7A4A14', '#1E1005'], { type: 'Canadian Whisky' }],
      ['Flavoured Whisky', ['broken-oak-cinnamon-whisky', 'latitude-55-canadian-whisky', 'latitude-55-canadian-whisky'], ['#7A2A14', '#200A05'], { type: 'Flavoured Whisky' }],
      ['Made in Alberta', ['latitude-55-canadian-whisky', 'broken-oak-cinnamon-whisky', 'broken-oak-cinnamon-whisky'], ['#5A3A1E', '#1A1006'], { region: 'Alberta' }],
      ['Craft Rum & Gin', ['latitude-55-kakwa-rum', 'latitude-55-northern-hare-gin', 'broken-oak-northern-gold-rum'], ['#1D3150', '#08101C'], { to: 'spirits' }]
    ] },
    spirits: { title: 'Spirits', nav: 'spirits', match: inColl('spirits'), tiles: [
      ['Soju', ['jinro-chamisul-fresh-soju', 'jinro-is-back-soju', 'jinro-chamisul-original-soju'], ['#1F6B45', '#08261A'], { category: 'soju' }],
      ['Rum', ['latitude-55-kakwa-rum', 'broken-oak-northern-gold-rum', 'broken-oak-northern-gold-rum'], ['#7A4A14', '#1E1005'], { category: 'rum' }],
      ['Gin', ['latitude-55-northern-hare-gin', 'latitude-55-kakwa-rum', 'latitude-55-kakwa-rum'], ['#2A3A5A', '#0A1020'], { category: 'gin' }],
      ['Flavoured Soju', ['jinro-strawberry-soju', 'jinro-green-grape-soju', 'jinro-grapefruit-soju'], ['#7A2A3A', '#22080F'], { type: 'Flavoured Soju' }],
      ['Whisky', ['latitude-55-canadian-whisky', 'broken-oak-cinnamon-whisky', 'broken-oak-cinnamon-whisky'], ['#5A3A1E', '#1A1006'], { to: 'whisky' }]
    ] },
    beer: { title: 'Beer', nav: 'beer', match: inColl('beer'), tiles: [
      ['Lager', ['bow-river-gingerbread-lager', 'leviathan-imperial-stout', 'non-alcoholic-smooth-ipa'], ['#5A4A1E', '#1A1406'], { type: 'Lager' }],
      ['Imperial Stout', ['leviathan-imperial-stout', 'bow-river-gingerbread-lager', 'bow-river-gingerbread-lager'], ['#1F4A4A', '#071616'], { type: 'Imperial Stout' }],
      ['Non-Alcoholic', ['non-alcoholic-smooth-ipa', 'non-alcoholic-tropical-sour', 'non-alcoholic-tropical-sour'], ['#2A5A3A', '#081A10'], { type: 'Non-Alcoholic' }],
      ['Alberta Craft', ['bow-river-gingerbread-lager', 'leviathan-imperial-stout', 'leviathan-imperial-stout'], ['#123247', '#06121A'], { region: 'Alberta' }]
    ] },
    champagne: { title: 'Sparkling', nav: 'wine', match: inColl('champagne'), tiles: [
      ['Prosecco', ['gigglewater-prosecco', 'gigglewater-prosecco-rose', 'gigglewater-prosecco-rose'], ['#5A6A3A', '#18200E'], { type: 'Prosecco' }],
      ['Prosecco Rosé', ['gigglewater-prosecco-rose', 'gigglewater-prosecco', 'gigglewater-prosecco'], ['#7A3448', '#200A12'], { type: 'Prosecco Rosé' }],
      ['All Wine', ['escorihuela-1884-limited-production-malbec', 'gigglewater-prosecco', 'escorihuela-1884-cabernet-sauvignon'], ['#5E1020', '#1A050A'], { to: 'wine' }]
    ] },
    gifts: { title: 'Gift Ideas', nav: 'explore', match: inColl('gifts'), tilesTitle: 'Shop Gifts By Type', tiles: [
      ['Whisky Gifts', ['latitude-55-canadian-whisky', 'broken-oak-cinnamon-whisky', 'broken-oak-cinnamon-whisky'], ['#7A4A14', '#1E1005'], { category: 'whisky' }],
      ['Rum Gifts', ['latitude-55-kakwa-rum', 'broken-oak-northern-gold-rum', 'broken-oak-northern-gold-rum'], ['#5A3A1E', '#1A1006'], { category: 'rum' }],
      ['Gin Gifts', ['latitude-55-northern-hare-gin', 'latitude-55-kakwa-rum', 'latitude-55-kakwa-rum'], ['#2A3A5A', '#0A1020'], { category: 'gin' }],
      ['Bubbly Gifts', ['gigglewater-prosecco-rose', 'gigglewater-prosecco', 'gigglewater-prosecco'], ['#7A3448', '#200A12'], { category: 'champagne' }],
      ['Premium Soju', ['jinro-24-soju', 'jinro-is-back-soju', 'jinro-is-back-soju'], ['#1F6B45', '#08261A'], { category: 'soju' }]
    ] },
    offers: { title: 'Special Offers', nav: 'specials', match: function (p) { return !!WC.ui.was(p) || (p.collections || []).indexOf('offers') > -1; }, tilesTitle: 'Shop Deals By Type', tiles: [
      ['Soju Deals', ['jinro-is-back-soju', 'jinro-24-soju', 'lotte-saero-apricot-soju'], ['#1F6B45', '#08261A'], { category: 'soju' }],
      ['Whisky Deals', ['broken-oak-cinnamon-whisky', 'latitude-55-canadian-whisky', 'latitude-55-canadian-whisky'], ['#7A4A14', '#1E1005'], { category: 'whisky' }],
      ['Wine Deals', ['escorihuela-1884-limited-production-malbec', 'escorihuela-1884-cabernet-sauvignon', 'escorihuela-1884-cabernet-sauvignon'], ['#5E1020', '#1A050A'], { category: 'wine' }],
      ['Sparkling Deals', ['gigglewater-prosecco', 'gigglewater-prosecco-rose', 'gigglewater-prosecco-rose'], ['#7A3448', '#200A12'], { category: 'champagne' }],
      ['Spirit Deals', ['latitude-55-kakwa-rum', 'latitude-55-northern-hare-gin', 'latitude-55-northern-hare-gin'], ['#1D3150', '#08101C'], { category: 'rum,gin' }]
    ] }
  };

  WC.pages.collection = function () {
    var U = WC.ui, esc = U.esc, icon = U.icon;
    var handle = document.body.dataset.collection || 'all';
    var C = COLLS[handle] || COLLS.all;
    var root = document.querySelector('[data-coll-root]'); if (!root) return;
    var base = WC.products.filter(C.match);

    /* ---------- state from URL ---------- */
    var params = new URLSearchParams(location.search);
    var state = { sort: params.get('sort') || 'best', q: (params.get('q') || '').trim() };
    FACETS.forEach(function (f) { var v = params.get(f[0]); state[f[0]] = v ? v.split(',').filter(Boolean) : []; });
    if (!SORTS.some(function (s) { return s[0] === state.sort; })) state.sort = 'best';
    // A "type" from a menu link that is really a category (e.g. type=Rum) becomes a category filter
    state.type = state.type.filter(function (v) {
      if (base.some(function (p) { return p.type === v; })) return true;
      var cat = Object.keys(CAT).find(function (k) { return k === v.toLowerCase() || CAT[k].toLowerCase() === v.toLowerCase(); });
      if (cat && state.category.indexOf(cat) < 0) state.category.push(cat);
      return !cat;
    });
    var shown = PAGE_SIZE;

    function priceIn(p, band) { var r = band.split('-'), lo = +r[0] || 0, hi = r[1] === '' ? Infinity : +r[1]; return p.price >= lo && p.price < hi; }
    function valueOf(p, key) {
      switch (key) {
        case 'type': return [p.type];
        case 'category': return [p.category];
        case 'price': return PRICES.filter(function (b) { return priceIn(p, b[0]); }).map(function (b) { return b[0]; });
        case 'sale': return U.was(p) ? ['1'] : [];
        case 'stock': return [p.stock === 'out-of-stock' ? 'out' : 'in'];
        default: return p[key] ? [p[key]] : [];
      }
    }
    function label(key, v) {
      if (key === 'category') return CAT[v] || v;
      if (key === 'price') { var b = PRICES.find(function (x) { return x[0] === v; }); return b ? b[1] : v; }
      if (key === 'sale') return 'On Sale';
      if (key === 'stock') return v === 'out' ? 'Out of stock' : 'In stock';
      if (key === 'size') return String(v).replace(/ ?ml/i, ' mL');
      return v;
    }
    function matchQ(p) {
      if (!state.q) return true;
      var hay = (p.name + ' ' + p.brand + ' ' + p.type + ' ' + p.category + ' ' + (CAT[p.category] || '') + ' ' + p.country + ' ' + (p.tags || []).join(' ')).toLowerCase();
      return state.q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
    }
    function passes(p, skip) {
      if (!matchQ(p)) return false;
      return FACETS.every(function (f) {
        var k = f[0], sel = state[k]; if (k === skip || !sel.length) return true;
        var vals = valueOf(p, k); return sel.some(function (s) { return vals.indexOf(s) > -1; });
      });
    }
    function sorted(list) {
      var s = state.sort, a = list.slice();
      a.sort(function (x, y) {
        if (s === 'price-asc') return x.price - y.price;
        if (s === 'price-desc') return y.price - x.price;
        if (s === 'name-asc') return x.name.localeCompare(y.name);
        if (s === 'name-desc') return y.name.localeCompare(x.name);
        if (s === 'newest') return (y.badge === 'new') - (x.badge === 'new') || String(y.dateAdded).localeCompare(String(x.dateAdded));
        return (x.bestSellerRank || 999) - (y.bestSellerRank || 999);
      });
      return a;
    }
    function writeUrl() {
      var q = new URLSearchParams();
      if (state.q) q.set('q', state.q);
      FACETS.forEach(function (f) { if (state[f[0]].length) q.set(f[0], state[f[0]].join(',')); });
      if (state.sort !== 'best') q.set('sort', state.sort);
      var s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
    }

    /* ---------- static layout ---------- */
    var isSearch = !!state.q && handle === 'all';
    var title = isSearch ? 'Search' : C.title;
    document.title = (isSearch ? 'Search results for “' + state.q + '”' : C.title) + ' | AB Liquor Outlet';
    var heading = isSearch ? 'Results for “' + esc(state.q) + '”' : (C.title.indexOf('Shop') === 0 ? esc(C.title) : 'Shop ' + esc(C.title));
    function tileHref(t) {
      var p = Object.assign({}, t[3]); var to = p.to || handle; delete p.to;
      return U.coll(to, Object.keys(p).length ? p : null);
    }
    var tiles = (C.tiles || []).map(function (t) {
      var imgs = t[1].map(function (id) { return '<img src="' + U.cut(id) + '" alt="" loading="lazy">'; }).join('');
      return '<a class="brand-card" href="' + tileHref(t) + '"><span class="brand-img" style="--g1:' + t[2][0] + ';--g2:' + t[2][1] + '">' + imgs + '</span><span class="brand-name">' + esc(t[0]) + '</span></a>';
    }).join('');

    root.innerHTML =
      '<section class="ch" style="--bg:url(\'' + new URL(U.url('assets/images/banners/collection-' + (COLLS[handle] ? handle : 'all') + '.jpg'), location.href).href + '\')">' +
        '<nav class="ch-crumbs" aria-label="Breadcrumb"><ol><li><a href="' + U.url('index.html') + '">Home</a></li><li aria-current="page">' + esc(title) + '</li></ol></nav>' +
        '<h1>' + esc(title) + '</h1></section>' +
      (tiles && !isSearch ? '<section class="brands ctypes" aria-labelledby="types-h"><div class="wrap sec-head"><h2 class="h-sec on-dark" id="types-h">' + esc(C.tilesTitle || 'Shop By ' + C.title + ' Types') + '</h2><p class="sub">' + esc(C.tilesSub || 'Explore products from different ' + C.title + ' types') + '</p></div>' +
        '<div><div class="car-track" data-car>' + tiles + '</div>' + U.ctrlHtml() + '</div></section>' : '') +
      '<section class="cshop" aria-labelledby="shop-h"><div class="wrap">' +
        '<h2 class="h-sec" id="shop-h">' + heading + '</h2>' +
        '<div class="cf-bar"><button class="cf-btn" type="button" data-open-filter aria-controls="filterDrawer">' + filterIcon() + 'Filter<span class="cf-n" data-filter-n></span></button>' +
          '<p class="cf-count" data-count aria-live="polite"></p>' +
          '<div class="cf-sort"><label for="cf-sort">Sort By</label><div class="cf-select"><select id="cf-sort" data-sort>' + SORTS.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === state.sort ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select>' + icon('down') + '</div></div></div>' +
        '<div class="cf-chips" data-chips></div>' +
        '<div class="cgrid" data-grid></div>' +
        '<p class="center cg-more"><a class="link-arrow" href="#" data-more>Load More' + icon('arrow') + '</a></p>' +
      '</div></section>';

    var drawer = document.createElement('aside');
    drawer.className = 'drawer left fdrawer'; drawer.id = 'filterDrawer'; drawer.setAttribute('aria-label', 'Filters'); drawer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(drawer);

    function filterIcon() { return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 7h10M17 7h4M3 17h4M11 17h10"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>'; }

    /* ---------- filter drawer (choices apply on "Apply Filters") ---------- */
    var pending = null, openSecs = {};
    function facetValues(key) {
      var counts = {};
      base.forEach(function (p) { if (!passes(p, key)) return; valueOf(p, key).forEach(function (v) { counts[v] = (counts[v] || 0) + 1; }); });
      var all = {}; base.forEach(function (p) { valueOf(p, key).forEach(function (v) { all[v] = 1; }); });
      var keys = Object.keys(all);
      if (key === 'price') keys = PRICES.map(function (b) { return b[0]; }).filter(function (k) { return all[k]; });
      else if (key !== 'stock') keys.sort(function (a, b) { return label(key, a).localeCompare(label(key, b)); });
      if (key === 'stock' && !all.out) keys = ['in'];
      return keys.map(function (v) { return [v, counts[v] || 0]; });
    }
    function renderDrawer() {
      var secs = FACETS.map(function (f) {
        var key = f[0], vals = facetValues(key);
        if (!vals.length || (vals.length < 2 && key !== 'sale' && key !== 'stock' && !state[key].length)) return '';
        var sel = pending[key], open = openSecs[key] != null ? openSecs[key] : sel.length > 0;
        return '<div class="fd-sec"><button class="fd-sum" type="button" aria-expanded="' + open + '" data-fd="' + key + '">' + f[1] + (sel.length ? ' <span class="fd-dot">(' + sel.length + ')</span>' : '') + icon(open ? 'minus' : 'plus') + '</button>' +
          '<div class="fd-panel"' + (open ? '' : ' hidden') + '>' + vals.map(function (v) {
            var id = 'fd-' + key + '-' + String(v[0]).replace(/[^a-z0-9]/gi, '');
            return '<label class="fd-opt" for="' + id + '"><input type="checkbox" id="' + id + '" data-k="' + key + '" value="' + esc(v[0]) + '"' + (sel.indexOf(v[0]) > -1 ? ' checked' : '') + (v[1] || sel.indexOf(v[0]) > -1 ? '' : ' disabled') + '><span>' + esc(label(key, v[0])) + '</span><small>(' + v[1] + ')</small></label>';
          }).join('') + '</div></div>';
      }).join('');
      drawer.innerHTML = '<div class="drawer-head"><h2>Filter</h2><button type="button" aria-label="Close filters" data-close-drawer>' + icon('x') + '</button></div>' +
        '<div class="drawer-body">' + secs + '</div>' +
        '<div class="fd-foot"><button class="btn-red" type="button" data-apply>Apply Filters</button><button class="fd-clear" type="button" data-clear-all>Clear all</button></div>';
    }
    root.querySelector('[data-open-filter]').addEventListener('click', function () {
      pending = {}; FACETS.forEach(function (f) { pending[f[0]] = state[f[0]].slice(); });
      renderDrawer(); U.openDrawer('filterDrawer');
    });
    drawer.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fd]');
      if (b) { var k = b.dataset.fd, open = b.getAttribute('aria-expanded') !== 'true'; openSecs[k] = open; b.setAttribute('aria-expanded', open); b.nextElementSibling.hidden = !open; b.querySelector('.icon').outerHTML = icon(open ? 'minus' : 'plus'); return; }
      if (e.target.closest('[data-apply]')) { FACETS.forEach(function (f) { state[f[0]] = pending[f[0]]; }); shown = PAGE_SIZE; update(); U.closeDrawer(); root.querySelector('[data-open-filter]').focus(); return; }
      if (e.target.closest('[data-clear-all]')) { FACETS.forEach(function (f) { pending[f[0]] = []; }); renderDrawer(); }
    });
    drawer.addEventListener('change', function (e) {
      var c = e.target; if (!c.dataset.k) return;
      var list = pending[c.dataset.k], i = list.indexOf(c.value);
      if (c.checked && i < 0) list.push(c.value); if (!c.checked && i > -1) list.splice(i, 1);
      var sum = drawer.querySelector('[data-fd="' + c.dataset.k + '"]'); var dot = sum.querySelector('.fd-dot');
      if (dot) dot.remove(); if (list.length) sum.firstChild.after(Object.assign(document.createElement('span'), { className: 'fd-dot', textContent: ' (' + list.length + ')' }));
    });

    /* ---------- grid ---------- */
    var grid = root.querySelector('[data-grid]'), more = root.querySelector('[data-more]');
    function update() {
      var list = sorted(base.filter(function (p) { return passes(p); }));
      var n = list.length, end = Math.min(shown, n);
      grid.innerHTML = n ? list.slice(0, end).map(function (p) { return U.card(p); }).join('') :
        '<div class="cg-empty"><p>No products match these filters.</p><button class="btn-red" type="button" data-reset>Clear filters</button></div>';
      root.querySelector('[data-count]').innerHTML = n ? 'Showing <b>' + (n ? 1 : 0) + '-' + end + '</b> out of <b>' + n + '</b>' : 'Showing <b>0</b> products';
      more.parentElement.hidden = end >= n;
      var active = [];
      if (state.q && !isSearch) active.push(['q', state.q, '“' + state.q + '”']);
      FACETS.forEach(function (f) { state[f[0]].forEach(function (v) { active.push([f[0], v, label(f[0], v)]); }); });
      root.querySelector('[data-filter-n]').textContent = active.length ? ' (' + active.length + ')' : '';
      root.querySelector('[data-chips]').innerHTML = active.length ? active.map(function (a) {
        return '<button class="cf-chip" type="button" data-chip="' + a[0] + '" data-v="' + esc(a[1]) + '">' + esc(a[2]) + icon('x') + '<span class="sr-only">Remove filter</span></button>';
      }).join('') + '<button class="cf-clear" type="button" data-reset>Clear all</button>' : '';
      writeUrl();
    }
    root.addEventListener('click', function (e) {
      var c = e.target.closest('[data-chip]');
      if (c) { var k = c.dataset.chip; if (k === 'q') state.q = ''; else state[k] = state[k].filter(function (v) { return v !== c.dataset.v; }); shown = PAGE_SIZE; update(); return; }
      if (e.target.closest('[data-reset]')) { FACETS.forEach(function (f) { state[f[0]] = []; }); if (!isSearch) state.q = ''; shown = PAGE_SIZE; update(); return; }
      if (e.target.closest('[data-more]')) { e.preventDefault(); var first = shown; shown += PAGE_SIZE; update(); var nxt = grid.children[first]; if (nxt) { var a = nxt.querySelector('a[href]:not([tabindex])'); a && a.focus({ preventScroll: true }); } }
    });
    root.querySelector('[data-sort]').addEventListener('change', function (e) { state.sort = e.target.value; shown = PAGE_SIZE; update(); });
    update();
  };
})(window.WC);
