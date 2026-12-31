/*
 * AB Liquor Outlet (ABLO) — storefront script.
 * Draws the header (with mega menu), promo ticker, footer, cart drawer, search suggestions
 * and age check on every page, then fills the homepage sections from assets/js/products.js.
 *
 * Edit STORE (addresses, phones, hours) and MENU (mega menu columns) below.
 */
(function (WC) {
  'use strict';

  /* ======================================================================
     Settings — replace the [placeholders] with the client's real details
     ====================================================================== */
  var STORE = {
    name: 'AB Liquor Outlet',
    legalAge: 18,
    email: '[store email]',        // [PLACEHOLDER] contact-form messages go to this address
    freeDelivery: 150,
    deliveryFee: null,             // [PLACEHOLDER] fee for delivery orders under freeDelivery, e.g. 9.99 (null = "confirmed by phone")
    gst: 0.05,                     // GST in Alberta (no PST)
    deposit: { small: 0.10, large: 0.25 }, // Alberta beverage container deposit: 1 L or less / over 1 L
    stores: [
      { address: '[Store address 1], Calgary, AB', phone: '[Phone number]', hours: [['Monday to Thursday', '10am - 10pm'], ['Friday & Saturday', '10am - 11pm'], ['Sunday', '11am - 9pm']] },
      { address: '[Store address 2], Calgary, AB', phone: '[Phone number]', hours: [['Monday to Thursday', '10am - 10pm'], ['Friday & Saturday', '10am - 11pm'], ['Sunday', '11am - 9pm']] }
    ],
    ticker: ['Free Delivery on Orders Over $150', 'Same Day Local Delivery', 'New Soju Flavours Just Landed', 'Alberta Craft Spirits', 'ABLO Rewards Coming Soon'],
    // The flash-sale card on the homepage counts down to this date/time (local time).
    flashSale: { id: 'latitude-55-kakwa-rum', ends: nextSunday() }
  };

  function nextSunday() {
    var d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7)); d.setHours(23, 59, 0, 0); return d.toISOString();
  }

  /* ---------- Helpers ---------- */
  var root = (document.body && document.body.dataset.root) || '';
  function url(p) { return root + p; }
  function coll(handle, params) { return url('collections/' + handle + '.html' + (params ? '?' + new URLSearchParams(params).toString() : '')); }
  function prodUrl(p) { return url('products/product.html?id=' + encodeURIComponent(p.id)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return '$' + Number(n).toFixed(2); }
  function byId(id) { return WC.products.find(function (p) { return p.id === id; }); }
  function was(p) { var c = WC.compareAt && WC.compareAt[p.id]; return c && c > p.price ? c : null; }
  function save(p) { var c = was(p); return c ? Math.round(c - p.price) : 0; }
  function abvLine(p) { return (p.abv != null ? p.abv + '% abv / ' : '') + String(p.size).replace(/ ?ml/i, 'mL').replace(' can', ' can'); }
  function store(key, val) { try { if (val === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { return null; } }
  var cut = function (id) { return url('assets/images/cutouts/' + id + '.webp'); };
  var img = function (p) { return url(p.image); };

  /* ---------- Icons ---------- */
  var P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    cart: '<path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    phone: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    bag: '<path d="M6 7h12l1 14H5zM9 7a3 3 0 0 1 6 0"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    piggy: '<path d="M5 11a7 6 0 0 1 13-2h2v4l-2 1-1 4h-3v-2h-4v2H7l-1-3a6 6 0 0 1-1-4z"/><circle cx="15" cy="10" r=".8"/>',
    repeat: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
    facebook: '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H7v3h2v9h3v-9h2.5l.5-3h-3V7a1 1 0 0 1 1-1h2z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    store: '<path d="M4 10v10h16V10M3 6l1.5-3h15L21 6v1.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0A2.5 2.5 0 0 1 3 7.5zM10 20v-5h4v5"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9"/>',
    idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16.5c.6-1.6 1.9-2.5 3.5-2.5s2.9.9 3.5 2.5M14.5 10h4M14.5 13.5h3"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 8 3.5 7 8 12 8zm0 0s1.5-5 4-4.5S17 8 12 8z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
    glass: '<path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8.5 21h7"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5M15.5 4.8a3.2 3.2 0 0 1 0 6.4M17.5 14.8c1.8.8 3 2.6 3.5 5.2"/>',
    leaf: '<path d="M12 2 13.6 5.4 15.5 4.6 14.9 8.7 17.5 6.1 18.2 7.8 21 7.2 19.9 10.2 21.2 11 16.8 14.4 17.4 16 13 15.3 13.3 20.4 10.7 20.4 11 15.3 6.6 16 7.2 14.4 2.8 11 4.1 10.2 3 7.2 5.8 7.8 6.5 6.1 9.1 8.7 8.5 4.6 10.4 5.4Z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>', lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    xsoc: '<path d="M4 4l16 16M20 4 4 20"/>'
  };
  function icon(n, cls) { return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; }
  var ARROW = icon('arrow');

  /* ======================================================================
     Mega menu — same structure for every item:
     link columns on the left (a rule before "rule" columns), "Discover all" button,
     product carousel on the right (pick = which products to show).
     ====================================================================== */
  var VIEW_ALL = 'View all';
  var MENU = [
    { label: 'Soju', href: coll('soju'), discover: ['Discover all Soju', coll('soju')],
      cols: [
        { h: 'Classic Soju', links: [['Original', coll('soju', { type: 'Soju', q: 'original' })], ['Fresh', coll('soju', { type: 'Soju', q: 'fresh' })], ['Zero Sugar', coll('soju', { type: 'Soju', q: 'zero' })], ['Premium 24%', byLink('jinro-24-soju')], [VIEW_ALL, coll('soju', { type: 'Soju' })]] },
        { h: 'Flavoured Soju', links: [['Strawberry', byLink('jinro-strawberry-soju')], ['Grapefruit', byLink('jinro-grapefruit-soju')], ['Green Grape', byLink('jinro-green-grape-soju')], ['Apricot', byLink('lotte-saero-apricot-soju')], ['Lychee', byLink('hallasan-lychee-soju')], ['Pineapple', byLink('hallasan-pineapple-soju')], [VIEW_ALL, coll('soju', { type: 'Flavoured Soju' })]] },
        { h: 'Brands', rule: true, links: [['Jinro', coll('all', { brand: 'Jinro' })], ['Lotte', coll('all', { brand: 'Lotte' })], ['Hallasan', coll('all', { brand: 'Hallasan' })], [VIEW_ALL, url('pages/brands.html')]] }
      ], title: 'Soju', pick: function (p) { return p.category === 'soju'; } },
    { label: 'Wine', href: coll('wine'), discover: ['Discover all Wine', coll('wine')],
      cols: [
        { h: 'Trending', links: [['New Arrivals', coll('all', { sort: 'newest' })], ['Gift Picks', coll('gifts')], ['Hot Deals', coll('offers')]] },
        { h: 'Wine', links: [['Red', coll('wine', { type: 'Red Wine' })], ['Malbec', byLink('escorihuela-1884-limited-production-malbec')], ['Cabernet Sauvignon', byLink('escorihuela-1884-cabernet-sauvignon')], ['Argentina', coll('all', { country: 'Argentina' })], [VIEW_ALL, coll('wine')]] },
        { h: 'Sparkling', rule: true, links: [['Prosecco', coll('champagne', { type: 'Prosecco' })], ['Prosecco Rosé', coll('champagne', { type: 'Prosecco Rosé' })], ['Italy', coll('all', { country: 'Italy' })], [VIEW_ALL, coll('champagne')]] }
      ], title: 'Wine & Sparkling', pick: function (p) { return p.category === 'wine' || p.category === 'champagne'; } },
    { label: 'Whisky', href: coll('whisky'), discover: ['Discover all Whisky', coll('whisky')],
      cols: [
        { h: 'Canadian Whisky', links: [['Small Batch', byLink('latitude-55-canadian-whisky')], ['Made in Alberta', coll('whisky', { region: 'Alberta' })], [VIEW_ALL, coll('whisky', { type: 'Canadian Whisky' })]] },
        { h: 'Flavoured Whisky', links: [['Cinnamon', byLink('broken-oak-cinnamon-whisky')], [VIEW_ALL, coll('whisky', { type: 'Flavoured Whisky' })]] },
        { h: 'Alberta Craft', rule: true, links: [['Latitude 55', coll('all', { brand: 'Latitude 55' })], ['Broken Oak', coll('all', { brand: 'Broken Oak' })], ['Craft Rum', coll('spirits', { type: 'Rum' })], ['Craft Gin', coll('spirits', { type: 'Gin' })], [VIEW_ALL, coll('all', { region: 'Alberta' })]] }
      ], title: 'Whisky & Craft', pick: function (p) { return ['whisky', 'rum', 'gin'].indexOf(p.category) > -1; } },
    { label: 'Spirits', href: coll('spirits'), discover: ['Discover all Spirits', coll('spirits')],
      cols: [
        { h: 'Rum', links: [['Gold Rum', byLink('broken-oak-northern-gold-rum')], ['Aged Rum', byLink('latitude-55-kakwa-rum')], [VIEW_ALL, coll('spirits', { type: 'Rum' })]] },
        { h: 'Gin', links: [['Craft Gin', byLink('latitude-55-northern-hare-gin')], [VIEW_ALL, coll('spirits', { type: 'Gin' })]] },
        { h: 'Other Spirits', rule: true, links: [['Soju', coll('soju')], ['Flavoured Soju', coll('soju', { type: 'Flavoured Soju' })], ['Whisky', coll('whisky')], [VIEW_ALL, coll('spirits')]] }
      ], title: 'Spirits', pick: function (p) { return ['rum', 'gin', 'whisky', 'soju'].indexOf(p.category) > -1 && p.type !== 'Flavoured Soju'; } },
    { label: 'Beer', href: coll('beer'), discover: ['Discover all Beer', coll('beer')],
      cols: [
        { h: 'Craft Beer', links: [['Lager', coll('beer', { type: 'Lager' })], ['Imperial Stout', coll('beer', { type: 'Imperial Stout' })], [VIEW_ALL, coll('beer')]] },
        { h: 'Non-Alcoholic', links: [['Smooth IPA', byLink('non-alcoholic-smooth-ipa')], ['Tropical Sour', byLink('non-alcoholic-tropical-sour')], [VIEW_ALL, coll('beer', { type: 'Non-Alcoholic' })]] }
      ], title: 'Beer', pick: function (p) { return p.category === 'beer'; } },
    'sep',
    { label: 'Services', href: url('pages/about.html'),
      cols: [
        { h: 'Corporate', links: [['Discover our corporate gifting program', url('pages/contact.html')]] },
        { h: 'Rewards', links: [['Learn more!', url('pages/about.html#rewards')]] },
        { h: 'Upcoming Events', rule: true, links: [['Discover our tastings & in-store events', url('pages/about.html#events')]] }
      ] },
    { label: 'Specials', href: coll('offers'), discover: ['Discover all Deals', coll('offers')],
      cols: [{ h: 'Daily Deals', wide: true, links: [['Soju', coll('soju')], ['Whisky', coll('whisky')], ['Wine', coll('wine')], ['Beer', coll('beer')], ['Shop all offers', coll('offers')]] }],
      title: 'Specials', pick: function (p) { return !!was(p); } },
    { label: 'Explore', href: url('pages/about.html'),
      cols: [
        { h: 'New Arrivals', links: [['Soju', coll('soju', { sort: 'newest' })], ['Whisky', coll('whisky', { sort: 'newest' })], ['Sparkling', coll('champagne', { sort: 'newest' })]] },
        { h: 'Gift Center', links: [['Gift Sets', coll('gifts')], ['Fine & Rare', coll('all', { sort: 'price-desc' })], ['Gift Card', url('pages/contact.html')], [VIEW_ALL, coll('gifts')]] },
        { h: 'AB Liquor Outlet', rule: true, links: [['Our Story', url('pages/about.html')], ['Latest News', url('pages/about.html#news')], ['Store Hours', url('pages/contact.html#hours')], ['Contact Us', url('pages/contact.html')]] }
      ], title: 'Explore', pick: function (p) { return p.badge === 'new' || p.featured; } }
  ];
  function byLink(id) { return url('products/product.html?id=' + id); }

  /* ======================================================================
     Header
     ====================================================================== */
  function megaHtml(m, i) {
    var cols = m.cols.map(function (c) {
      return '<div class="mega-col' + (c.rule ? ' has-rule' : '') + (c.wide ? ' wide' : '') + '"><h3 class="mega-h">' + esc(c.h) + '</h3><ul>' +
        c.links.map(function (l) { return '<li><a href="' + l[1] + '">' + esc(l[0]) + (l[0] === VIEW_ALL ? icon('arrow') : '') + '</a></li>'; }).join('') + '</ul></div>';
    }).join('');
    var right = '';
    if (m.pick) {
      var list = WC.products.filter(m.pick).sort(function (a, b) { return a.bestSellerRank - b.bestSellerRank; }).slice(0, 10);
      right = '<div class="mega-right"><h3 class="mega-h">' + esc(m.title) + '</h3><div class="mega-prods" data-car>' + list.map(function (p) {
        return '<div class="mp"><a class="mp-img" href="' + prodUrl(p) + '" tabindex="-1"><img src="' + img(p) + '" alt="" loading="lazy" width="150" height="200"></a><a class="mp-name" href="' + prodUrl(p) + '">' + esc(p.name) + '</a><a class="mp-cta" href="' + prodUrl(p) + '">Explore Now</a></div>';
      }).join('') + '</div>' + ctrlHtml() + '</div>';
    }
    return '<div class="mega" id="mega-' + i + '" role="region" aria-label="' + esc(m.label) + ' menu"><div class="wrap mega-in">' +
      '<button class="mega-close" type="button" aria-label="Close menu" data-mega-close>' + icon('x') + '</button>' +
      '<div class="mega-left"><div class="mega-cols">' + cols + '</div>' + (m.discover ? '<a class="btn-line" href="' + m.discover[1] + '" style="margin-top:' + (m.cols.length ? 24 : 0) + 'px">' + esc(m.discover[0]) + '</a>' : '') + '</div>' + right + '</div></div>';
  }
  function ctrlHtml() {
    return '<div class="car-ctrl"><div class="car-bar"><span></span></div><div class="car-arrows"><button class="car-btn" type="button" data-prev aria-label="Previous">' + icon('left') + '</button><button class="car-btn" type="button" data-next aria-label="Next">' + icon('right') + '</button></div></div>';
  }
  function renderHeader() {
    var el = document.getElementById('site-header'); if (!el) return;
    var active = document.body.dataset.nav || '';
    var nav = MENU.map(function (m, i) {
      if (m === 'sep') return '<li aria-hidden="true"><span class="nav-sep"></span></li>';
      return '<li data-mega-item><a class="nav-link" href="' + m.href + '" aria-haspopup="true" aria-expanded="false" aria-controls="mega-' + i + '"' + (active === m.label.toLowerCase() ? ' aria-current="page"' : '') + '><span>' + esc(m.label) + '</span></a>' + megaHtml(m, i) + '</li>';
    }).join('');
    el.outerHTML =
      '<header class="hdr" id="top">' +
        '<div class="wrap hdr-top">' +
          '<div style="display:flex;align-items:center;gap:14px"><button class="hdr-burger" type="button" aria-label="Open menu" data-open-menu>' + icon('menu') + '</button>' +
          '<a class="hdr-logo" href="' + url('index.html') + '" aria-label="AB Liquor Outlet home"><img src="' + url('assets/images/logo/ablo-logo-dark.png') + '" alt="AB Liquor Outlet" width="640" height="202"></a></div>' +
          '<div class="hdr-search"><form action="' + url('collections/all.html') + '" role="search"><button type="submit" aria-label="Search">' + icon('search') + '</button>' +
            '<input type="search" name="q" autocomplete="off" aria-label="Search products" placeholder="What are you looking for?" data-search>' +
            '<button class="hdr-shuffle" type="button" aria-label="Surprise me — open a random bottle" title="Surprise me" data-shuffle>' + icon('shuffle') + '</button></form><div class="suggest" data-suggest role="listbox"></div></div>' +
          '<div class="hdr-icons"><a href="' + url('pages/wishlist.html') + '" aria-label="Wishlist">' + icon('heart') + '<span class="hdr-count" data-wish-count data-n="0">0</span></a>' +
            '<a href="' + url('pages/account.html') + '" aria-label="My account">' + icon('user') + '</a>' +
            '<button type="button" aria-label="Open cart" data-open-cart>' + icon('cart') + '<span class="hdr-count" data-cart-count data-n="0">0</span></button></div>' +
        '</div>' +
        '<div class="wrap hdr-nav"><nav aria-label="Main"><ul class="nav">' + nav + '</ul></nav>' +
          '<div class="hdr-addr">' + STORE.stores.map(function (s) { return '<p>' + icon('pin') + esc(s.address) + '</p>'; }).join('') + '</div></div>' +
      '</header>' +
      '<div class="ticker" aria-label="Store news"><div class="ticker-track">' + (function () { var t = STORE.ticker.map(function (x) { return '<span>' + icon('leaf', 'is-fill') + esc(x) + '</span>'; }).join(''); return t + t + t + t; })() + '</div></div>';
  }

  /* ======================================================================
     Footer
     ====================================================================== */
  function renderFooter() {
    var el = document.getElementById('site-footer'); if (!el) return;
    var col = function (h, links) { return '<div class="ftr-col"><h3>' + h + '</h3><ul>' + links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + '</a></li>'; }).join('') + '</ul></div>'; };
    var stores = STORE.stores.map(function (s) {
      return '<p class="ftr-line">' + icon('pin') + esc(s.address) + '</p><p class="ftr-line">' + icon('phone') + esc(s.phone) + '</p>' +
        '<dl class="ftr-hours">' + s.hours.map(function (h) { return '<div><dt>' + esc(h[0]) + '</dt><dd style="margin-top:10px">' + esc(h[1]) + '</dd></div>'; }).join('') + '</dl>';
    }).join('');
    el.outerHTML =
      '<section class="subscribe" aria-labelledby="sub-h"><div class="subscribe-in"><h2 id="sub-h">Subscribe Today</h2><p>Be the first to know about our exclusive offers and news straight to your inbox!</p>' +
        '<form data-subscribe novalidate><label class="sr-only" for="sub-email">Email address</label><input id="sub-email" type="email" required placeholder="Enter your email here"><button type="submit">Subscribe</button></form><p class="msg" data-sub-msg role="status"></p></div></section>' +
      '<footer class="ftr"><div class="wrap ftr-top">' +
        '<div class="ftr-brand"><a class="ftr-logo" href="' + url('index.html') + '"><img src="' + url('assets/images/logo/ablo-logo-dark.png') + '" alt="AB Liquor Outlet" width="640" height="202" loading="lazy"></a>' +
          '<div class="ftr-stores"><h3>Visit Our Stores</h3>' + stores + '</div>' +
          '<div class="ftr-socials"><a href="#" aria-label="Facebook">' + icon('facebook') + '</a><a href="#" aria-label="Instagram">' + icon('instagram') + '</a><a href="#" aria-label="X">' + icon('xsoc') + '</a></div></div>' +
        col('Our Collection', [['Soju', coll('soju')], ['Whisky', coll('whisky')], ['Wine', coll('wine')], ['Spirits', coll('spirits')], ['Beer', coll('beer')]]) +
        col('Service &amp; Support', [['Contact', url('pages/contact.html')], ['FAQ', url('pages/faq.html')], ['Shipping', url('pages/shipping.html')], ['Returns', url('pages/returns.html')], ['About Us', url('pages/about.html')]]) +
        col('Your Information', [['My Account', url('pages/account.html')], ['Wishlist', url('pages/wishlist.html')], ['Order', url('pages/cart.html')], ['Privacy', url('pages/privacy.html')], ['Terms', url('pages/terms.html')]]) +
      '</div><div class="wrap ftr-bottom"><p>&copy; ' + new Date().getFullYear() + ' AB Liquor Outlet (ABLO). Please drink responsibly. You must be ' + STORE.legalAge + '+ to purchase alcohol in Alberta; ID is checked on delivery.</p>' +
        '<div class="ftr-pay" aria-label="Payment methods"><span>VISA</span><span>MC</span><span>AMEX</span><span>DEBIT</span><span>PAY</span></div></div></footer>' +
      '<div class="overlay" data-overlay></div>' +
      mobileNavHtml() + cartDrawerHtml() +
      '<div class="toast" data-toast role="status" aria-live="polite"></div>';
  }
  function mobileNavHtml() {
    var items = MENU.filter(function (m) { return m !== 'sep'; }).map(function (m, i) {
      return '<div class="mnav-item"><button class="mnav-btn" type="button" aria-expanded="false" aria-controls="mnav-' + i + '">' + esc(m.label) + icon('plus') + '</button><div class="mnav-panel" id="mnav-' + i + '">' +
        m.cols.map(function (c) { return '<h3>' + esc(c.h) + '</h3>' + c.links.map(function (l) { return '<a href="' + l[1] + '">' + esc(l[0]) + '</a>'; }).join(''); }).join('') +
        (m.discover ? '<a class="btn-line" href="' + m.discover[1] + '">' + esc(m.discover[0]) + '</a>' : '') + '</div></div>';
    }).join('');
    return '<aside class="drawer left" id="mobileNav" aria-label="Menu" aria-hidden="true"><div class="drawer-head"><img src="' + url('assets/images/logo/ablo-logo-dark.png') + '" alt="AB Liquor Outlet"><button type="button" aria-label="Close menu" data-close-drawer>' + icon('x') + '</button></div>' +
      '<div class="drawer-body">' + items + '<div class="mnav-addr">' + STORE.stores.map(function (s) { return '<p>' + esc(s.address) + '</p>'; }).join('') + '</div></div></aside>';
  }

  /* ======================================================================
     Cart (stored in the browser until checkout is connected)
     ====================================================================== */
  var WISH_KEY = 'ablo_wish';
  function wish() { return (store(WISH_KEY) || []).filter(function (id) { return byId(id); }); }
  function inWish(id) { return wish().indexOf(id) > -1; }
  function toggleWish(id) {
    var w = wish(), i = w.indexOf(id), on = i < 0;
    if (on) w.unshift(id); else w.splice(i, 1);
    store(WISH_KEY, w); renderWish(); return on;
  }
  function wishBtn(p, cls) {
    var on = inWish(p.id);
    return '<button class="' + (cls || 'pc-wish') + '" type="button" data-wish="' + p.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Add ') + esc(p.name) + (on ? ' from' : ' to') + ' wishlist">' + icon('heart') + '</button>';
  }
  function renderWish() {
    var w = wish();
    document.querySelectorAll('[data-wish-count]').forEach(function (e) { e.textContent = w.length; e.dataset.n = w.length; });
    document.querySelectorAll('[data-wish]').forEach(function (b) {
      var on = w.indexOf(b.dataset.wish) > -1, p = byId(b.dataset.wish);
      b.setAttribute('aria-pressed', on); if (p) b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + p.name + (on ? ' from' : ' to') + ' wishlist');
    });
    document.dispatchEvent(new CustomEvent('ablo:wish'));
  }

  var CART_KEY = 'ablo_cart';
  function cart() { return store(CART_KEY) || []; }
  function setCart(c) { store(CART_KEY, c); renderCart(); document.dispatchEvent(new CustomEvent('ablo:cart')); }
  function addToCart(id, qty) {
    var c = cart(), line = c.find(function (l) { return l.id === id; });
    if (line) line.qty = Math.min(24, line.qty + qty); else c.push({ id: id, qty: qty });
    setCart(c);
  }
  function cartDrawerHtml() {
    return '<aside class="drawer right" id="cartDrawer" aria-label="Cart" aria-hidden="true"><div class="drawer-head"><h2>Your Cart</h2><button type="button" aria-label="Close cart" data-close-drawer>' + icon('x') + '</button></div><div class="drawer-body" data-cart-body></div><div data-cart-foot></div></aside>';
  }
  function renderCart() {
    var c = cart().filter(function (l) { return byId(l.id); });
    var n = c.reduce(function (a, l) { return a + l.qty; }, 0);
    document.querySelectorAll('[data-cart-count]').forEach(function (e) { e.textContent = n; e.dataset.n = n; });
    var body = document.querySelector('[data-cart-body]'), foot = document.querySelector('[data-cart-foot]');
    if (!body) return;
    if (!c.length) { body.innerHTML = '<div class="cart-empty"><p>Your cart is empty.</p><a class="btn-red" href="' + coll('all') + '">Start shopping</a></div>'; foot.innerHTML = ''; return; }
    var sub = 0;
    body.innerHTML = '<div class="cart-lines">' + c.map(function (l) {
      var p = byId(l.id); sub += p.price * l.qty;
      return '<div class="cart-line"><img src="' + img(p) + '" alt=""><div><b>' + esc(p.name) + '</b><small>' + esc(p.size) + '</small><br><span class="cart-qty"><button type="button" data-cq="-1" data-id="' + p.id + '" aria-label="Decrease">' + icon('minus') + '</button><span>' + l.qty + '</span><button type="button" data-cq="1" data-id="' + p.id + '" aria-label="Increase">' + icon('plus') + '</button></span></div>' +
        '<div style="text-align:right">' + money(p.price * l.qty) + '<br><button class="rm" type="button" data-rm="' + p.id + '">Remove</button></div></div>';
    }).join('') + '</div>';
    var left = STORE.freeDelivery - sub;
    foot.innerHTML = '<div class="cart-foot"><div class="row"><span>Subtotal</span><b>' + money(sub) + '</b></div><small>' + (left > 0 ? 'Add ' + money(left) + ' more for free delivery.' : 'You qualify for free delivery!') + ' Taxes and deposit calculated at checkout.</small><a class="btn-red" href="' + url('pages/checkout.html') + '">Checkout</a><a class="cart-view" href="' + url('pages/cart.html') + '">View cart</a></div>';
  }

  /* ======================================================================
     Drawers, toast
     ====================================================================== */
  var openEl = null;
  function openDrawer(id) {
    var el = document.getElementById(id); if (!el) return;
    closeMega(); openEl = el; el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    document.querySelector('[data-overlay]').classList.add('is-open'); document.body.style.overflow = 'hidden';
    var b = el.querySelector('[data-close-drawer]'); b && setTimeout(function () { b.focus(); }, 50);
  }
  function closeDrawer() {
    if (!openEl) return; openEl.classList.remove('is-open'); openEl.setAttribute('aria-hidden', 'true'); openEl = null;
    document.querySelector('[data-overlay]').classList.remove('is-open'); document.body.style.overflow = '';
  }
  var toastT;
  function toast(msg) { var t = document.querySelector('[data-toast]'); if (!t) return; t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2600); }

  /* ======================================================================
     Mega menu behaviour: opens on hover (with a short delay) or click / Enter
     ====================================================================== */
  var openItem = null, hoverT;
  function openMega(li) { if (openItem === li) return; closeMega(); openItem = li; li.classList.add('is-open'); li.querySelector('.nav-link').setAttribute('aria-expanded', 'true'); initCarousels(li); }
  function closeMega() { if (!openItem) return; openItem.classList.remove('is-open'); openItem.querySelector('.nav-link').setAttribute('aria-expanded', 'false'); openItem = null; }
  function bindMega() {
    document.querySelectorAll('[data-mega-item]').forEach(function (li) {
      li.addEventListener('mouseenter', function () { clearTimeout(hoverT); hoverT = setTimeout(function () { openMega(li); }, openItem ? 0 : 120); });
      li.addEventListener('mouseleave', function () { clearTimeout(hoverT); hoverT = setTimeout(function () { if (openItem === li) closeMega(); }, 220); });
      var a = li.querySelector('.nav-link');
      a.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); openMega(li); var f = li.querySelector('.mega a'); f && f.focus(); } });
      a.addEventListener('click', function (e) { if (matchMedia('(hover: none)').matches && openItem !== li) { e.preventDefault(); openMega(li); } });
    });
    document.addEventListener('focusin', function (e) { if (openItem && !openItem.contains(e.target)) closeMega(); });
  }

  /* ======================================================================
     Carousels: native scroll + arrows + progress bar
     ====================================================================== */
  function initCarousels(scope) {
    (scope || document).querySelectorAll('[data-car]').forEach(function (track) {
      if (track.dataset.ready) return; track.dataset.ready = '1';
      var box = track.parentElement, bar = box.querySelector('.car-bar span'), prev = box.querySelector('[data-prev]'), next = box.querySelector('[data-next]');
      function upd() {
        var max = track.scrollWidth - track.clientWidth, frac = track.clientWidth / track.scrollWidth;
        if (bar) { bar.style.width = Math.max(8, frac * 100) + '%'; bar.style.left = (max > 0 ? track.scrollLeft / max : 0) * (100 - Math.max(8, frac * 100)) + '%'; }
        if (prev) prev.disabled = track.scrollLeft <= 2; if (next) next.disabled = track.scrollLeft >= max - 2;
      }
      function step() { var c = track.children[0]; var gap = parseFloat(getComputedStyle(track).columnGap) || 24; return c ? (c.getBoundingClientRect().width + gap) * Math.max(1, Math.floor(track.clientWidth / (c.getBoundingClientRect().width + gap)) - 1 || 1) : 300; }
      prev && prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
      next && next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
      track.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
      setTimeout(upd, 400);
    });
  }

  /* ======================================================================
     Search: typing placeholder, suggestions, surprise-me
     ====================================================================== */
  function bindSearch() {
    var input = document.querySelector('[data-search]'), box = document.querySelector('[data-suggest]'); if (!input) return;
    var phrases = ['What are you looking for?', 'Search for soju, whisky, wine...', 'Find what’s on your mind'], pi = 0, ci = 0, del = false;
    (function type() {
      if (document.activeElement !== input && !input.value) {
        var ph = phrases[pi]; input.placeholder = ph.slice(0, ci);
        if (!del && ci++ >= ph.length) { del = true; return setTimeout(type, 1800); }
        if (del && ci-- <= 0) { del = false; pi = (pi + 1) % phrases.length; ci = 0; }
      }
      setTimeout(type, del ? 35 : 75);
    })();
    var act = -1;
    function render() {
      var q = input.value.trim().toLowerCase(); act = -1;
      if (q.length < 2) { box.classList.remove('is-open'); return; }
      var res = WC.products.filter(function (p) { return (p.name + ' ' + p.brand + ' ' + p.type + ' ' + p.category).toLowerCase().indexOf(q) > -1; }).slice(0, 6);
      box.innerHTML = res.length ? res.map(function (p) { return '<a href="' + prodUrl(p) + '" role="option"><img src="' + img(p) + '" alt=""><span>' + esc(p.name) + '<small>' + esc(p.brand) + ' · ' + esc(p.size) + '</small></span><b>' + money(p.price) + '</b></a>'; }).join('') +
        '<a class="all" href="' + url('collections/all.html?q=' + encodeURIComponent(q)) + '">See all results for “' + esc(q) + '”</a>' : '<p class="none">No bottles match “' + esc(q) + '”.</p>';
      box.classList.add('is-open');
    }
    input.addEventListener('input', render); input.addEventListener('focus', render);
    input.addEventListener('keydown', function (e) {
      var links = box.querySelectorAll('a'); if (!links.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length; links.forEach(function (l, i) { l.classList.toggle('is-active', i === act); }); }
      else if (e.key === 'Enter' && act > -1) { e.preventDefault(); location.href = links[act].href; }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.hdr-search')) box.classList.remove('is-open'); });
    document.querySelector('[data-shuffle]').addEventListener('click', function () { var p = WC.products[Math.floor(Math.random() * WC.products.length)]; location.href = prodUrl(p); });
  }

  /* ======================================================================
     Age check (Alberta: 18+)
     ====================================================================== */
  function ageGate() {
    if (store('ablo_age_ok')) return;
    var d = document.createElement('div'); d.className = 'age'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'age-h');
    d.innerHTML = '<div class="age-box"><img src="' + url('assets/images/logo/ablo-logo-dark.png') + '" alt="AB Liquor Outlet"><h2 id="age-h">Are you ' + STORE.legalAge + ' or older?</h2><p>You must be of legal drinking age in Alberta to enter this site.</p><div class="btns"><button class="btn-red" type="button" data-age-yes>Yes, I am</button><button class="btn-line" type="button" data-age-no>No</button></div><p class="no" data-age-msg></p></div>';
    document.body.appendChild(d); document.body.style.overflow = 'hidden';
    d.querySelector('[data-age-yes]').focus();
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-age-yes]')) { store('ablo_age_ok', true); d.remove(); document.body.style.overflow = ''; }
      if (e.target.closest('[data-age-no]')) d.querySelector('[data-age-msg]').textContent = 'Sorry, you must be of legal drinking age to visit this site.';
    });
  }

  /* ======================================================================
     Product card
     ====================================================================== */
  function card(p, opts) {
    opts = opts || {};
    var s = save(p), w = was(p);
    if (opts.flash) {
      return '<article class="pc is-flash"><span class="flash-tag">' + icon('bolt') + 'Flash Sale</span>' + wishBtn(p) + '<a class="pc-img" href="' + prodUrl(p) + '" tabindex="-1">' + (s ? '<span class="save"><small>SAVE</small>$' + s + '</span>' : '') + '<img src="' + img(p) + '" alt="' + esc(p.name) + '" loading="lazy" width="330" height="330"></a>' +
        '<div class="pc-body"><h3 class="pc-name"><a href="' + prodUrl(p) + '">' + esc(p.name) + '</a></h3><p class="pc-meta">' + esc(abvLine(p)) + '</p><p class="pc-price">' + (w ? '<s>' + money(w) + '</s>' : '') + '<b>' + money(p.price) + '</b></p></div>' +
        '<div class="pc-foot"><div class="flash-band"><span data-flash-left>Deal ends soon</span><div class="bar"><span data-flash-bar style="width:40%"></span></div></div><button class="pc-btn" type="button" data-add="' + p.id + '">Add To Cart</button></div></article>';
    }
    return '<article class="pc">' + wishBtn(p) + '<a class="pc-img" href="' + prodUrl(p) + '" tabindex="-1">' + (s ? '<span class="save"><small>SAVE</small>$' + s + '</span>' : '') + '<img src="' + img(p) + '" alt="' + esc(p.name) + '" loading="lazy" width="330" height="330"></a>' +
      '<h3 class="pc-name"><a href="' + prodUrl(p) + '">' + esc(p.name) + '</a></h3><div class="pc-foot"><p class="pc-meta">' + esc(abvLine(p)) + '</p><p class="pc-price">' + (w ? '<s>' + money(w) + '</s>' : '') + '<span>' + money(p.price) + '</span></p>' +
      (p.stock === 'out-of-stock' ? '<button class="pc-btn is-sold" type="button" disabled>Sold Out</button>' : '<button class="pc-btn" type="button" data-add="' + p.id + '">Add To Cart</button>') + '</div></article>';
  }

  /* ======================================================================
     Homepage
     ====================================================================== */
  function fill(sel, html) { var el = document.querySelector(sel); if (el) el.innerHTML = html; return el; }
  function home() {
    if (document.body.dataset.page !== 'home') return;
    var sorted = WC.products.slice().sort(function (a, b) { return a.bestSellerRank - b.bestSellerRank; });

    // New arrivals: newest first
    var fresh = WC.products.slice().sort(function (a, b) { return (b.dateAdded || '').localeCompare(a.dateAdded || '') || (b.badge === 'new') - (a.badge === 'new'); }).slice(0, 10);
    fill('[data-new]', fresh.map(function (p) { return card(p); }).join(''));

    // Limited time offers: products with a regular price; the flash-sale bottle sits 4th
    var deals = sorted.filter(function (p) { return was(p) && p.id !== STORE.flashSale.id; });
    var flash = byId(STORE.flashSale.id);
    var offerCards = deals.map(function (p) { return card(p); });
    if (flash) offerCards.splice(3, 0, card(flash, { flash: true }));
    var grid = fill('[data-offers]', offerCards.join(''));
    if (grid) {
      var cards = grid.children, SHOW = 9;
      for (var i = SHOW; i < cards.length; i++) cards[i].classList.add('is-hidden');
      var more = document.querySelector('[data-load-more]');
      if (more) { if (cards.length <= SHOW) more.hidden = true; more.addEventListener('click', function (e) { e.preventDefault(); grid.querySelectorAll('.is-hidden').forEach(function (c) { c.classList.remove('is-hidden'); }); more.hidden = true; }); }
      flashTimer();
    }

    // Shop by category tabs
    var TABS = [
      { key: 'soju', label: 'Soju', icon: 'jinro-is-back-soju', f: function (p) { return p.category === 'soju'; }, promo: 'jinro-24-soju', all: ['Shop All Soju', coll('soju')], g: ['#1B5E3B', '#0A2A1A'] },
      { key: 'whisky', label: 'Whisky', icon: 'latitude-55-canadian-whisky', f: function (p) { return ['whisky', 'rum'].indexOf(p.category) > -1; }, promo: 'latitude-55-canadian-whisky', all: ['Shop All Whisky', coll('whisky')], g: ['#7A4A14', '#2A1606'] },
      { key: 'wine', label: 'Wine', icon: 'escorihuela-1884-cabernet-sauvignon', f: function (p) { return p.category === 'wine' || p.category === 'champagne'; }, promo: 'escorihuela-1884-limited-production-malbec', all: ['Shop All Wine', coll('wine')], g: ['#5C1020', '#1E060B'] },
      { key: 'spirits', label: 'Spirits', icon: 'latitude-55-northern-hare-gin', f: function (p) { return ['gin', 'rum', 'soju'].indexOf(p.category) > -1 && p.type !== 'Flavoured Soju'; }, promo: 'latitude-55-northern-hare-gin', all: ['Shop All Spirits', coll('spirits')], g: ['#1D3150', '#08101C'] },
      { key: 'beer', label: 'Beer', icon: 'bow-river-gingerbread-lager', f: function (p) { return p.category === 'beer'; }, promo: 'leviathan-imperial-stout', all: ['Shop All Beer', coll('beer')], g: ['#123247', '#06121A'] },
      { key: 'featured', label: 'Featured', icon: 'gigglewater-prosecco-rose', f: function (p) { return p.featured || was(p); }, promo: 'gigglewater-prosecco-rose', all: ['Shop All Offers', coll('offers')], g: ['#6B2436', '#22080F'] }
    ];
    var tabsEl = document.querySelector('[data-cat-tabs]'), panels = document.querySelector('[data-cat-panels]');
    if (tabsEl) {
      tabsEl.innerHTML = TABS.map(function (t, i) { return '<button class="cat-tab" type="button" role="tab" id="tab-' + t.key + '" aria-controls="panel-' + t.key + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '"><img src="' + cut(t.icon) + '" alt="" width="30" height="56">' + t.label + '</button>'; }).join('');
      panels.innerHTML = TABS.map(function (t, i) {
        var list = sorted.filter(t.f).filter(function (p) { return p.id !== t.promo; }).slice(0, 6), pp = byId(t.promo), s = save(pp);
        var span = list.length < 4 ? ' span-' + (4 - list.length) : '';
        var promo = '<a class="cat-promo' + span + '" href="' + prodUrl(pp) + '" style="--g1:' + t.g[0] + ';--g2:' + t.g[1] + '"><img src="' + cut(pp.id) + '" alt="" loading="lazy"><span class="cat-promo-copy"><b>' + (s ? 'SAVE $' + s + ' - ' : '') + esc(pp.name) + '</b><span>Shop Now' + ARROW + '</span></span></a>';
        var cardsH = list.map(function (p) { return card(p); });
        cardsH.splice(Math.min(6, cardsH.length), 0, promo);
        return '<div class="cat-panel" role="tabpanel" id="panel-' + t.key + '" aria-labelledby="tab-' + t.key + '"' + (i ? ' hidden' : '') + '><div class="cat-grid">' + cardsH.join('') + '</div><p class="center cat-more"><a class="link-arrow" href="' + t.all[1] + '">' + t.all[0] + ARROW + '</a></p></div>';
      }).join('');
      var tabs = tabsEl.querySelectorAll('[role=tab]');
      function sel(btn) { tabs.forEach(function (b) { var on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; }); }
      tabsEl.addEventListener('click', function (e) { var b = e.target.closest('[role=tab]'); if (b) sel(b); });
      tabsEl.addEventListener('keydown', function (e) { var i = [].indexOf.call(tabs, document.activeElement); if (i < 0) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); sel(n); } });
    }

    // Holiday deals: right grid
    var holiday = ['escorihuela-1884-cabernet-sauvignon', 'gigglewater-prosecco', 'jinro-24-soju', 'broken-oak-cinnamon-whisky', 'latitude-55-northern-hare-gin', 'lotte-saero-apricot-soju'].map(byId).filter(Boolean);
    fill('[data-holiday]', holiday.map(function (p) { return card(p); }).join(''));

    // Shop by spirits (switchable with the heading dropdown)
    var SETS = {
      Spirits: [['Soju', 'jinro-chamisul-fresh-soju', coll('soju')], ['Whisky', 'latitude-55-canadian-whisky', coll('whisky')], ['Rum', 'latitude-55-kakwa-rum', coll('spirits', { type: 'Rum' })], ['Gin', 'latitude-55-northern-hare-gin', coll('spirits', { type: 'Gin' })], ['Flavoured Soju', 'jinro-green-grape-soju', coll('soju', { type: 'Flavoured Soju' })], ['Flavoured Whisky', 'broken-oak-cinnamon-whisky', coll('whisky', { type: 'Flavoured Whisky' })]],
      Soju: [['Jinro', 'jinro-is-back-soju', coll('all', { brand: 'Jinro' })], ['Lotte Saero', 'lotte-saero-zero-sugar-soju', coll('all', { brand: 'Lotte' })], ['Hallasan', 'hallasan-pineapple-soju', coll('all', { brand: 'Hallasan' })], ['Premium 24%', 'jinro-24-soju', byLink('jinro-24-soju')], ['Zero Sugar', 'jinro-is-back-zero-sugar-soju', coll('soju', { q: 'zero' })], ['Fruit Flavours', 'jinro-strawberry-soju', coll('soju', { type: 'Flavoured Soju' })]],
      'Wine & Beer': [['Red Wine', 'escorihuela-1884-limited-production-malbec', coll('wine')], ['Prosecco', 'gigglewater-prosecco', coll('champagne')], ['Rosé Bubbles', 'gigglewater-prosecco-rose', coll('champagne', { type: 'Prosecco Rosé' })], ['Craft Beer', 'bow-river-gingerbread-lager', coll('beer')], ['Stout', 'leviathan-imperial-stout', coll('beer', { type: 'Imperial Stout' })], ['Non-Alcoholic', 'non-alcoholic-tropical-sour', coll('beer', { type: 'Non-Alcoholic' })]]
    };
    var spTrack = document.querySelector('[data-spirits]'), spLabel = document.querySelector('[data-sp-label]'), spBtn = document.querySelector('[data-sp-pick]'), spMenu = document.querySelector('[data-sp-menu]');
    function spRender(name) {
      spTrack.innerHTML = SETS[name].map(function (s) { return '<a class="sp-card" href="' + s[2] + '"><img src="' + cut(s[1]) + '" alt="" loading="lazy"><b>' + esc(s[0]) + '</b><span class="link-arrow">Shop Collection' + ARROW + '</span></a>'; }).join('');
      spLabel.textContent = name; spTrack.scrollLeft = 0; spTrack.dispatchEvent(new Event('scroll'));
      spMenu.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-current', b.textContent === name); });
    }
    if (spTrack) {
      spMenu.innerHTML = Object.keys(SETS).map(function (k) { return '<button type="button">' + k + '</button>'; }).join('');
      spRender('Spirits');
      spBtn.addEventListener('click', function () { var o = !spMenu.classList.contains('is-open'); spMenu.classList.toggle('is-open', o); spBtn.setAttribute('aria-expanded', o); });
      spMenu.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; spRender(b.textContent); spMenu.classList.remove('is-open'); spBtn.setAttribute('aria-expanded', 'false'); });
      document.addEventListener('click', function (e) { if (!e.target.closest('.spirits-h')) { spMenu.classList.remove('is-open'); spBtn.setAttribute('aria-expanded', 'false'); } });
    }

    slider(document.querySelector('[data-hero]'), '.hero-slide', 7000, true);
    slider(document.querySelector('[data-feat]'), '.feat-slide', 6000, false);
  }

  function flashTimer() {
    var left = document.querySelector('[data-flash-left]'), bar = document.querySelector('[data-flash-bar]'); if (!left) return;
    var end = new Date(STORE.flashSale.ends).getTime(), span = 7 * 864e5;
    (function tick() {
      var ms = end - Date.now();
      if (ms <= 0) { left.textContent = 'Deal ended'; bar.style.width = '100%'; return; }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
      left.textContent = 'Ends in ' + (d ? d + 'd ' : '') + h + 'h ' + m + 'm';
      bar.style.width = Math.min(100, Math.max(4, (1 - ms / span) * 100)) + '%';
      setTimeout(tick, 30000);
    })();
  }

  // Generic fading slider: dots (hero) or progress bar (featured), arrows, autoplay, swipe
  function slider(box, sel, interval, dots) {
    if (!box) return;
    var slides = box.querySelectorAll(sel), cur = 0, t, n = slides.length;
    var dotWrap = box.querySelector('[data-dots]'), bar = box.querySelector('.car-bar span');
    if (dots && dotWrap) dotWrap.innerHTML = [].map.call(slides, function (s, i) { return '<button type="button" aria-label="Slide ' + (i + 1) + '" aria-current="' + (i === 0) + '"></button>'; }).join('');
    function go(i) {
      slides[cur].classList.remove('is-active'); slides[cur].setAttribute('aria-hidden', 'true');
      cur = (i + n) % n; slides[cur].classList.add('is-active'); slides[cur].setAttribute('aria-hidden', 'false');
      if (dotWrap) dotWrap.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-current', k === cur); });
      if (bar) { bar.style.width = (100 / n) + '%'; bar.style.left = (cur * 100 / n) + '%'; }
      restart();
    }
    function restart() { clearInterval(t); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) t = setInterval(function () { go(cur + 1); }, interval); }
    box.querySelector('[data-prev]').addEventListener('click', function () { go(cur - 1); });
    box.querySelector('[data-next]').addEventListener('click', function () { go(cur + 1); });
    if (dotWrap) dotWrap.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go([].indexOf.call(dotWrap.children, b)); });
    box.addEventListener('mouseenter', function () { clearInterval(t); }); box.addEventListener('mouseleave', restart);
    var sx = null; box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); sx = null; });
    if (bar) { bar.style.width = (100 / n) + '%'; bar.style.left = '0%'; }
    restart();
  }

  /* ======================================================================
     Global clicks & keys
     ====================================================================== */
  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target, el;
      if ((el = t.closest('[data-add]'))) {
        var p = byId(el.dataset.add); addToCart(p.id, 1);
        el.textContent = 'Added ✓'; el.classList.add('is-added'); setTimeout(function () { el.textContent = 'Add To Cart'; el.classList.remove('is-added'); }, 1500);
        toast(p.name + ' added to cart'); return;
      }
      if ((el = t.closest('[data-wish]'))) {
        var wp = byId(el.dataset.wish), on = toggleWish(wp.id);
        el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop');
        toast(on ? wp.name + ' saved to your wishlist' : wp.name + ' removed from your wishlist'); return;
      }
      if (t.closest('[data-open-cart]')) { openDrawer('cartDrawer'); return; }
      if (t.closest('[data-open-menu]')) { openDrawer('mobileNav'); return; }
      if (t.closest('[data-close-drawer]') || t.closest('[data-overlay]')) { closeDrawer(); return; }
      if (t.closest('[data-mega-close]')) { closeMega(); return; }
      if ((el = t.closest('[data-cq]'))) { var c = cart(), l = c.find(function (x) { return x.id === el.dataset.id; }); l.qty = Math.max(1, Math.min(24, l.qty + +el.dataset.cq)); setCart(c); return; }
      if ((el = t.closest('[data-rm]'))) { setCart(cart().filter(function (x) { return x.id !== el.dataset.rm; })); return; }
      if ((el = t.closest('.mnav-btn'))) { var pn = document.getElementById(el.getAttribute('aria-controls')), o = !pn.classList.contains('is-open'); pn.classList.toggle('is-open', o); el.setAttribute('aria-expanded', o); return; }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMega(); closeDrawer(); var s = document.querySelector('[data-suggest]'); s && s.classList.remove('is-open'); } });
    var f = document.querySelector('[data-subscribe]');
    f && f.addEventListener('submit', function (e) {
      e.preventDefault(); var inp = f.querySelector('input'), msg = document.querySelector('[data-sub-msg]');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim())) { msg.style.color = '#FF8A8A'; msg.textContent = 'Please enter a valid email address.'; inp.focus(); return; }
      msg.style.color = ''; msg.textContent = 'Thanks for subscribing! Watch your inbox for our next offer.'; inp.value = '';
    });
  }

  // Shared helpers for page scripts (collection.js, product.js ...)
  WC.ui = { card: card, icon: icon, url: url, coll: coll, prodUrl: prodUrl, esc: esc, money: money, was: was, save: save, cut: cut, byId: byId, initCarousels: initCarousels, ctrlHtml: ctrlHtml, openDrawer: openDrawer, closeDrawer: closeDrawer, toast: toast, addToCart: addToCart, abvLine: abvLine, cart: cart, setCart: setCart, wish: wish, toggleWish: toggleWish, wishBtn: wishBtn, store: STORE };

  function init() {
    renderHeader(); renderFooter(); bind(); bindMega(); bindSearch(); home();
    var pg = WC.pages && WC.pages[document.body.dataset.page]; if (pg) pg();
    renderCart(); renderWish(); initCarousels(document.querySelector('main')); ageGate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window.WC);
