/*
 * AB Liquor Outlet (ABLO) — product page (products/product.html?id=<product id>).
 * Layout follows the reference product page: photo + buy box, Product Details / Delivery,
 * grey "about" band with tasting notes, Craft Cocktails, You may also like, sticky add-to-cart bar.
 *
 * Edit DELIVERY for the store's real delivery options and RECIPES for the cocktail ideas.
 */
(function (WC) {
  'use strict';
  WC.pages = WC.pages || {};

  // [PLACEHOLDER] Replace with the store's real delivery / pickup terms.
  var DELIVERY = [
    ['pin', 'Local Pickup & Delivery (Calgary)', 'Select a pickup store or delivery at checkout', 'Same Day'],
    ['truck', 'Delivery Across Calgary', 'Free on orders over $150. ID checked at the door (18+).', '1-2 Business Days']
  ];

  // Main collection for each category (breadcrumb + "Shop" button)
  var HOME = { soju: ['soju', 'Soju'], whisky: ['whisky', 'Whisky'], rum: ['spirits', 'Spirits'], gin: ['spirits', 'Spirits'], wine: ['wine', 'Wine'], champagne: ['champagne', 'Sparkling'], beer: ['beer', 'Beer'] };

  // Classic serves per category: [name, short intro, ingredients, method]
  var RECIPES = {
    soju: [
      ['Yogurt Soju', 'A sweet, creamy Korean favourite that tastes like a grown-up smoothie.', ['1 bottle soju (360 mL)', '2 small bottles yogurt drink (65 mL each)', '250 mL lemon-lime soda', 'Ice'], 'Pour everything into a jug over ice, stir gently and serve in small glasses.'],
      ['Somaek', 'The classic soju-and-beer bomb served at Korean barbecues.', ['1 shot soju (30 mL)', '1 glass cold lager (about 250 mL)'], 'Pour the beer into a glass, add the soju and give it a quick stir. Cheers — "geonbae!"']
    ],
    whisky: [
      ['Whisky Highball', 'Light, bubbly and refreshing — the easiest way to enjoy whisky.', ['45 mL whisky', '120 mL chilled soda water', 'Lemon twist', 'Ice'], 'Fill a tall glass with ice, add the whisky, top with soda and stir once. Garnish with lemon.'],
      ['Old Fashioned', 'A timeless sipper that lets the whisky shine.', ['60 mL whisky', '1 tsp simple syrup', '2 dashes aromatic bitters', 'Orange peel', 'Large ice cube'], 'Stir whisky, syrup and bitters with ice, strain over a large cube and express the orange peel on top.']
    ],
    rum: [
      ['Classic Daiquiri', 'Three ingredients, perfectly balanced.', ['60 mL rum', '25 mL fresh lime juice', '15 mL simple syrup'], 'Shake hard with ice and strain into a chilled coupe.'],
      ['Rum & Ginger', 'Warm spice and zesty ginger in a tall glass.', ['45 mL rum', '120 mL ginger beer', 'Lime wedge', 'Ice'], 'Build over ice in a tall glass, squeeze in the lime and stir.']
    ],
    gin: [
      ['Gin & Tonic', 'Crisp, botanical and endlessly refreshing.', ['45 mL gin', '150 mL tonic water', 'Cucumber or lime', 'Ice'], 'Fill a glass with ice, add gin, top with tonic and garnish.'],
      ["Bee's Knees", 'Bright citrus and honey — a 1920s classic.', ['60 mL gin', '20 mL fresh lemon juice', '20 mL honey syrup (2:1 honey and water)'], 'Shake with ice and strain into a chilled glass.']
    ],
    wine: [
      ['Red Wine Sangria', 'A fruity jug drink for sharing.', ['1 bottle red wine (750 mL)', '60 mL brandy or orange liqueur', '1 orange and 1 apple, sliced', '250 mL soda water'], 'Combine wine, liqueur and fruit; chill for 2 hours. Top with soda just before serving.'],
      ['Mulled Wine', 'Warm and spiced for cold Alberta nights.', ['1 bottle red wine (750 mL)', '1 orange, sliced', '2 cinnamon sticks, 4 cloves, 1 star anise', '2–3 tbsp honey'], 'Warm everything gently (do not boil) for 15 minutes, then ladle into mugs.']
    ],
    champagne: [
      ['Bellini', 'Peach and bubbles — elegant and easy.', ['30 mL peach purée', '120 mL chilled Prosecco'], 'Add the purée to a flute and slowly top with Prosecco.'],
      ['Mimosa', 'The brunch classic.', ['75 mL chilled Prosecco', '75 mL fresh orange juice'], 'Pour the orange juice into a flute and top with Prosecco.']
    ],
    beer: [
      ['Lemon Shandy', 'A light, zesty summer refresher.', ['200 mL lager', '200 mL lemonade'], 'Half-fill a chilled glass with lager and top with lemonade.'],
      ['Michelada', 'Savoury, spicy and refreshing.', ['1 can lager', '30 mL lime juice', 'Dash of hot sauce and Worcestershire', 'Salt or chili-salt rim', 'Ice'], 'Rim a glass with salt, add lime, sauces and ice, then top with cold beer.']
    ]
  };

  WC.pages.product = function () {
    var U = WC.ui, esc = U.esc, icon = U.icon, money = U.money;
    var root = document.querySelector('[data-product-root]'); if (!root) return;
    var id = new URLSearchParams(location.search).get('id');
    var p = id && U.byId(id);

    if (!p) {
      document.title = 'Product not found | AB Liquor Outlet';
      root.innerHTML = '<section class="pd-missing wrap"><h1 class="h-sec">Product not found</h1><p>Sorry, we couldn’t find that bottle. It may have sold out or moved.</p><a class="btn-red" href="' + U.coll('all') + '">Shop All Products</a></section>';
      return;
    }

    var home = HOME[p.category] || ['all', 'Shop All'];
    var was = U.was(p), save = U.save(p);
    document.title = p.name + ' | AB Liquor Outlet';
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', p.description);
    var navKey = { soju: 'soju', whisky: 'whisky', rum: 'spirits', gin: 'spirits', wine: 'wine', champagne: 'wine', beer: 'beer' }[p.category];
    if (navKey) { var cur = [].find.call(document.querySelectorAll('.nav-link'), function (a) { return a.textContent.trim().toLowerCase() === navKey; }); if (cur) cur.setAttribute('aria-current', 'page'); }

    var size = String(p.size).replace(/ ?ml/i, 'mL');
    var details = [['Brand', p.brand], ['Type', p.type], ['Country', p.country], ['Region', p.region], ['Size', size], ['Alcohol', p.abv != null ? p.abv + '%' : ''], ['Vintage', p.vintage], ['SKU', p.sku]]
      .filter(function (d) { return d[1]; });
    var facts = [['Country', p.country], p.vintage ? ['Vintage', p.vintage] : ['Alcohol', p.abv != null ? p.abv + '%' : '—'], ['Style', p.type]];
    var tn = p.tastingNotes || {};
    var notes = [['Nose', tn.nose], ['Palate', tn.palate], ['Finish', tn.finish]].filter(function (n) { return n[1]; });
    var recipes = RECIPES[p.category] || RECIPES.whisky;
    var gallery = (p.gallery && p.gallery.length ? p.gallery : [p.image]);
    var sold = p.stock === 'out-of-stock';

    function priceHtml(cls) {
      return '<p class="' + cls + '">' + (was ? '<s>' + money(was) + '</s><span class="is-sale">' + money(p.price) + '</span>' : '<span>' + money(p.price) + '</span>') + '</p>';
    }
    function qtyHtml(name) {
      return '<div class="pd-qty" data-qty><button type="button" data-step="-1" aria-label="Decrease quantity for ' + esc(p.name) + '">' + icon('minus') + '</button>' +
        '<input type="number" inputmode="numeric" min="1" max="24" value="1" aria-label="Quantity" data-qty-input="' + name + '">' +
        '<button type="button" data-step="1" aria-label="Increase quantity for ' + esc(p.name) + '">' + icon('plus') + '</button></div>';
    }
    function buyBtn(extra) {
      return sold ? '<button class="pd-atc is-sold" type="button" disabled>Sold Out</button>' : '<button class="pd-atc' + (extra || '') + '" type="button" data-pd-add>Add To Cart</button>';
    }
    var DI = {
      pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
      truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'
    };
    function dIcon(k) { return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DI[k] + '</svg>'; }

    var related = WC.products.filter(function (x) { return x.id !== p.id; })
      .map(function (x) { return [x, (x.category === p.category ? 3 : 0) + (x.type === p.type ? 2 : 0) + (x.brand === p.brand ? 1 : 0) + ((x.collections || []).some(function (c) { return c !== 'all' && (p.collections || []).indexOf(c) > -1; }) ? 1 : 0)]; })
      .sort(function (a, b) { return b[1] - a[1] || (a[0].bestSellerRank || 99) - (b[0].bestSellerRank || 99); })
      .slice(0, 10).map(function (r) { return r[0]; });

    root.innerHTML =
      '<div class="wrap pd-crumbs"><nav aria-label="Breadcrumb"><ol><li><a href="' + U.coll(home[0]) + '">' + esc(home[1]) + '</a></li><li aria-current="page">' + esc(p.name) + '</li></ol></nav></div>' +
      '<section class="wrap pd-main">' +
        '<div class="pd-gallery">' +
          '<div class="pd-photo">' + (save ? '<span class="pd-save"><em>SAVE</em><strong>$' + save + '</strong></span>' : '') +
            '<img src="' + U.url(gallery[0]) + '" alt="' + esc(p.name) + '" width="607" height="607" data-pd-img></div>' +
          (gallery.length > 1 ? '<div class="pd-thumbs">' + gallery.map(function (g, i) { return '<button type="button" aria-label="Show image ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + ' data-thumb="' + U.url(g) + '"><img src="' + U.url(g) + '" alt=""></button>'; }).join('') + '</div>' : '') +
        '</div>' +
        '<div class="pd-info">' +
          '<h1>' + esc(p.name) + '</h1>' +
          '<p class="pd-size">' + esc(U.abvLine(p)) + '</p>' +
          '<p class="pd-desc">' + esc(p.description) + '</p>' +
          priceHtml('pd-price') +
          '<div class="pd-buy" data-buy>' + qtyHtml('main') + buyBtn() + U.wishBtn(p, 'pd-wish') + '</div>' +
          '<div class="pd-acc">' +
            '<details><summary><h2>Product Details</h2>' + icon('down') + '</summary><dl class="pd-details">' + details.map(function (d) { return '<div><dt>' + d[0] + ':</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('') + '</dl></details>' +
            '<details><summary><h2>Delivery</h2>' + icon('down') + '</summary><ul class="pd-delivery">' + DELIVERY.map(function (d) { return '<li>' + dIcon(d[0]) + '<span><b>' + esc(d[1]) + '</b><small>' + esc(d[2]) + '</small></span><em>' + esc(d[3]) + '</em></li>'; }).join('') + '</ul></details>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="pd-grey">' +
        '<section class="wrap pd-about" aria-labelledby="about-h">' +
          '<div><h2 id="about-h">' + esc(p.brand + ' ' + p.type) + '</h2><p>' + esc(p.description) + '</p>' +
            (notes.length ? '<h3>Tasting Notes</h3><ul>' + notes.map(function (n) { return '<li><b>' + n[0] + '</b> – ' + esc(n[1]) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
          '<dl class="pd-facts">' + facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1] || '—') + '</dd></div>'; }).join('') + '</dl>' +
        '</section>' +
        '<section class="wrap pd-cocktails" aria-labelledby="ck-h">' +
          '<div class="pd-ck-list"><h2 class="h-sec" id="ck-h">Craft Cocktails</h2><p class="pd-ck-intro">Take your mixology game to the next level. Try these easy serves with ' + esc(p.name) + ' or any of your favourite ' + esc(home[1].toLowerCase()) + '.</p>' +
            recipes.map(function (r, i) {
              return '<article class="pd-ck"><div class="pd-ck-img"><img src="' + U.cut(p.id) + '" alt="" loading="lazy"></div><div><h3>' + esc(r[0]) + '</h3><p>' + esc(r[1]) + '</p>' +
                '<button class="link-arrow" type="button" aria-expanded="false" aria-controls="ck-' + i + '" data-ck>Show Recipe' + icon('arrow') + '</button>' +
                '<div class="pd-ck-body" id="ck-' + i + '" hidden><ul>' + r[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p>' + esc(r[3]) + '</p></div></div></article>';
            }).join('') +
            '<a class="btn-line pd-ck-all" href="' + U.coll(home[0]) + '">Shop All ' + esc(home[1]) + '</a></div>' +
          '<div class="pd-ck-photo" style="--bg:url(\'' + new URL(U.url('assets/images/banners/collection-' + home[0] + '.jpg'), location.href).href + '\')"><img src="' + U.cut(p.id) + '" alt="" loading="lazy"></div>' +
        '</section>' +
        '<section class="pd-related" aria-labelledby="rel-h"><div class="wrap sec-head"><h2 class="h-sec" id="rel-h">You may also like</h2></div>' +
          '<div><div class="car-track" data-car>' + related.map(function (x) { return U.card(x); }).join('') + '</div>' + U.ctrlHtml() + '</div></section>' +
      '</div>' +
      '<div class="pd-sticky" data-sticky aria-hidden="true"><div class="wrap pd-sticky-in">' +
        '<img src="' + U.url(p.image) + '" alt="" width="75" height="75"><div class="pd-sticky-t"><p>' + esc(p.name) + '</p>' +
        '<p class="pd-sticky-p"><span>' + money(p.price) + '</span>' + (was ? '<s>' + money(was) + '</s>' : '') + '</p></div>' +
        '<div class="pd-buy">' + qtyHtml('sticky') + buyBtn() + '</div></div></div>';

    // Structured data for search engines (no offer data until prices are final)
    var ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: new URL(U.url(p.image), location.href).href, description: p.description, sku: p.sku, brand: { '@type': 'Brand', name: p.brand }, category: p.type });
    document.head.appendChild(ld);

    /* ---------- behaviour ---------- */
    var inputs = root.querySelectorAll('[data-qty-input]');
    function setQty(v) { v = Math.max(1, Math.min(24, parseInt(v, 10) || 1)); inputs.forEach(function (i) { i.value = v; }); return v; }
    root.addEventListener('click', function (e) {
      var s = e.target.closest('[data-step]');
      if (s) { var inp = s.parentElement.querySelector('input'); setQty(+inp.value + +s.dataset.step); return; }
      var add = e.target.closest('[data-pd-add]');
      if (add) {
        var q = setQty(inputs[0].value); U.addToCart(p.id, q); U.toast(q + ' × ' + p.name + ' added to cart');
        root.querySelectorAll('[data-pd-add]').forEach(function (b) { b.textContent = 'Added ✓'; b.classList.add('is-added'); setTimeout(function () { b.textContent = 'Add To Cart'; b.classList.remove('is-added'); }, 1600); });
        return;
      }
      var t = e.target.closest('[data-thumb]');
      if (t) { root.querySelector('[data-pd-img]').src = t.dataset.thumb; root.querySelectorAll('[data-thumb]').forEach(function (b) { b.toggleAttribute('aria-current', b === t); }); return; }
      var ck = e.target.closest('[data-ck]');
      if (ck) { var body = document.getElementById(ck.getAttribute('aria-controls')), open = body.hidden; body.hidden = !open; ck.setAttribute('aria-expanded', open); ck.firstChild.textContent = open ? 'Hide Recipe' : 'Show Recipe'; }
    });
    root.addEventListener('change', function (e) { if (e.target.matches('[data-qty-input]')) setQty(e.target.value); });

    // Sticky bar: shown once the main Add To Cart row has scrolled out of view
    var sticky = root.querySelector('[data-sticky]'), buy = root.querySelector('[data-buy]');
    if ('IntersectionObserver' in window && !sold) {
      new IntersectionObserver(function (en) {
        var show = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
        sticky.classList.toggle('is-on', show); sticky.setAttribute('aria-hidden', !show);
        document.body.classList.toggle('has-sticky', show);
      }).observe(buy);
    }
  };
})(window.WC);
