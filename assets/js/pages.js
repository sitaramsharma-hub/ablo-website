/*
 * AB Liquor Outlet (ABLO) — Cart, Wishlist and Account pages.
 *   pages/cart.html      data-page="cart"
 *   pages/wishlist.html  data-page="wishlist"
 *   pages/account.html   data-page="account"  (#login, #register, #recover)
 *
 * There is no online store backend yet, so:
 *   - the cart and wishlist are saved in the shopper's browser;
 *   - "Checkout Now" and the account forms show the messages in TEXT below.
 * When checkout / customer accounts are connected, replace checkout() and submitAccount().
 */
(function (WC) {
  'use strict';
  WC.pages = WC.pages || {};

  // [PLACEHOLDER] Wording shown until online checkout and customer accounts are connected.
  var TEXT = {
    checkoutTitle: 'Online checkout is coming soon',
    checkoutBody: 'We’re finishing our secure online checkout. To place this order today, call either store and we’ll have it ready for pickup or same-day delivery. Your cart is saved on this device.',
    accountSoon: 'Online accounts are launching soon. Thanks for your patience — in the meantime you can save favourites to your wishlist and order by phone or in store.',
    recoverSent: 'If an account exists for that email, we’ll send a link to reset your password.'
  };

  // Account page slider (headline, text, background banner)
  var SLIDES = [
    ['Your Next Favourite Bottle Awaits', 'Get picks based on what you love, from Korean soju to Alberta craft spirits.', 'soju'],
    ['Be First to Hear About New Arrivals', 'New flavours and limited bottles land every week. Members hear first.', 'whisky'],
    ['Unlock Member-Only Offers', 'Save more with exclusive deals and ABLO Rewards, coming soon.', 'offers'],
    ['Reorder Your Favourites in Seconds', 'Your wishlist and past orders, saved in one place.', 'wine']
  ];

  function bestSellers(exclude) {
    return WC.products.filter(function (p) { return exclude.indexOf(p.id) < 0 && p.stock !== 'out-of-stock'; })
      .sort(function (a, b) { return (a.bestSellerRank || 99) - (b.bestSellerRank || 99); }).slice(0, 10);
  }
  function carousel(U, title, list) {
    return '<section class="pd-related pg-rel" aria-labelledby="rel-h"><div class="wrap sec-head"><h2 class="h-sec" id="rel-h">' + title + '</h2></div>' +
      '<div><div class="car-track" data-car>' + list.map(function (x) { return U.card(x); }).join('') + '</div>' + U.ctrlHtml() + '</div></section>';
  }

  /* ======================================================================
     CART
     ====================================================================== */
  WC.pages.cart = function () {
    var U = WC.ui, esc = U.esc, icon = U.icon, money = U.money, S = U.store;
    var root = document.querySelector('[data-page-root]'); if (!root) return;
    var method = 'pickup-0';

    function lines() { return U.cart().filter(function (l) { return U.byId(l.id); }); }

    function render() {
      var c = lines();
      var head = '<div class="wrap ct-head"><h1>Your cart</h1><a class="ct-continue" href="' + U.coll('all') + '">Continue shopping</a></div>';
      if (!c.length) {
        root.innerHTML = head + '<section class="wrap ct-empty"><span class="ct-empty-ico">' + icon('cart') + '</span><h2>Your cart is empty</h2><p>Looks like you haven’t added anything yet.</p>' +
          '<a class="btn-red" href="' + U.coll('all') + '">Start Shopping</a></section>' + carousel(U, 'Best Sellers', bestSellers([]));
        U.initCarousels(root); return;
      }
      var sub = 0, count = 0;
      var rows = c.map(function (l) {
        var p = U.byId(l.id), w = U.was(p), t = p.price * l.qty; sub += t; count += l.qty;
        return '<tr class="ct-line">' +
          '<td class="ct-prod"><div class="ct-prod-in"><a class="ct-img" href="' + U.prodUrl(p) + '"><img src="' + U.url(p.image) + '" alt="" width="98" height="98"></a>' +
            '<div><a class="ct-name" href="' + U.prodUrl(p) + '">' + esc(p.name) + '</a><p class="ct-price">' + (w ? '<s>' + money(w) + '</s> ' : '') + money(p.price) + '</p><p class="ct-size">Size: ' + esc(String(p.size).replace(/ ?ml/i, 'mL')) + '</p></div></div></td>' +
          '<td class="ct-qty-cell"><div class="ct-qty-in"><div class="ct-qty"><button type="button" data-cq="-1" data-id="' + p.id + '" aria-label="Decrease quantity for ' + esc(p.name) + '"' + (l.qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button>' +
            '<input type="number" min="1" max="24" value="' + l.qty + '" aria-label="Quantity for ' + esc(p.name) + '" data-ct-qty="' + p.id + '">' +
            '<button type="button" data-cq="1" data-id="' + p.id + '" aria-label="Increase quantity for ' + esc(p.name) + '"' + (l.qty >= 24 ? ' disabled' : '') + '>' + icon('plus') + '</button></div>' +
            '<button class="ct-rm" type="button" data-rm="' + p.id + '" aria-label="Remove ' + esc(p.name) + '">' + icon('trash') + '</button></div></td>' +
          '<td class="ct-total">' + money(t) + '</td></tr>';
      }).join('');
      var left = S.freeDelivery - sub, pct = Math.min(100, sub / S.freeDelivery * 100);
      var opts = S.stores.map(function (st, i) { return ['pickup-' + i, 'Pickup — ' + st.address, 'Free · Usually ready in 1 hour']; })
        .concat([['delivery', 'Local delivery (Calgary)', left > 0 ? 'Free over ' + money(S.freeDelivery) : 'Free with this order']]);
      if (!opts.some(function (o) { return o[0] === method; })) method = opts[0][0];

      root.innerHTML = head +
        '<section class="wrap ct-body" aria-label="Cart items">' +
          '<table class="ct-table"><thead><tr><th scope="col">Product</th><th scope="col">Quantity</th><th scope="col">Total</th></tr></thead><tbody>' + rows + '</tbody></table>' +
          '<div class="ct-bottom">' +
            '<div class="ct-note"><label for="ct-note">Order note <span>(optional)</span></label><textarea id="ct-note" rows="4" placeholder="Gift message, delivery instructions…" data-ct-note>' + esc(sessionStorage.getItem('ablo_note') || '') + '</textarea></div>' +
            '<div class="ct-sum">' +
              '<div class="ct-free"><p>' + (left > 0 ? 'You’re <b>' + money(left) + '</b> away from free delivery' : '<b>You’ve unlocked free delivery!</b>') + '</p><div class="ct-bar" role="progressbar" aria-label="Progress to free delivery" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><span style="width:' + pct + '%"></span></div></div>' +
              '<fieldset class="ct-method"><legend>How would you like your order?</legend>' + opts.map(function (o) {
                return '<label><input type="radio" name="ct-method" value="' + o[0] + '"' + (o[0] === method ? ' checked' : '') + '><span><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></span></label>';
              }).join('') + '</fieldset>' +
              '<div class="ct-totals"><h2>Subtotal <small>(' + count + ' item' + (count > 1 ? 's' : '') + ')</small></h2><p>' + money(sub) + ' CAD</p></div>' +
              '<p class="ct-tax">Taxes, bottle deposit and delivery calculated at checkout.</p>' +
              '<label class="ct-age"><input type="checkbox" data-ct-age> <span>I confirm I am ' + S.legalAge + ' years of age or older and will show valid ID at pickup or delivery.</span></label>' +
              '<p class="ct-err" data-ct-err role="alert"></p>' +
              '<button class="ct-checkout" type="button" data-checkout>' + icon('lock') + 'Checkout Now</button>' +
              '<div class="ct-msg" data-ct-msg hidden></div>' +
            '</div>' +
          '</div>' +
        '</section>' +
        carousel(U, 'You may also like', bestSellers(c.map(function (l) { return l.id; })));
      U.initCarousels(root);
    }

    function checkout() {
      var age = root.querySelector('[data-ct-age]'), err = root.querySelector('[data-ct-err]'), msg = root.querySelector('[data-ct-msg]');
      if (!age.checked) { err.textContent = 'Please confirm you are ' + S.legalAge + ' or older to continue.'; age.focus(); return; }
      err.textContent = '';
      msg.innerHTML = '<h3>' + esc(TEXT.checkoutTitle) + '</h3><p>' + esc(TEXT.checkoutBody) + '</p><ul>' + S.stores.map(function (st) {
        return '<li>' + icon('phone') + '<span><b>' + esc(st.address) + '</b> ' + esc(st.phone) + '</span></li>';
      }).join('') + '</ul>';
      msg.hidden = false; msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    root.addEventListener('click', function (e) { if (e.target.closest('[data-checkout]')) checkout(); });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('[data-ct-qty]')) { var c = U.cart(), l = c.find(function (x) { return x.id === t.dataset.ctQty; }); l.qty = Math.max(1, Math.min(24, parseInt(t.value, 10) || 1)); U.setCart(c); }
      if (t.name === 'ct-method') method = t.value;
      if (t.matches('[data-ct-age]') && t.checked) root.querySelector('[data-ct-err]').textContent = '';
    });
    root.addEventListener('input', function (e) { if (e.target.matches('[data-ct-note]')) sessionStorage.setItem('ablo_note', e.target.value); });
    document.addEventListener('ablo:cart', function () {
      var age = root.querySelector('[data-ct-age]'), wasChecked = age && age.checked;
      var y = scrollY; render(); window.scrollTo(0, y);
      var a2 = root.querySelector('[data-ct-age]'); if (a2) a2.checked = !!wasChecked;
    });
    render();
  };

  /* ======================================================================
     WISHLIST
     ====================================================================== */
  WC.pages.wishlist = function () {
    var U = WC.ui, icon = U.icon;
    var root = document.querySelector('[data-page-root]'); if (!root) return;
    function render() {
      var w = U.wish(), list = w.map(U.byId);
      var head = '<div class="wrap ct-head"><h1>My Wishlist</h1>' + (w.length ? '<p class="wl-count">' + w.length + ' saved item' + (w.length > 1 ? 's' : '') + '</p>' : '') + '</div>';
      if (!w.length) {
        root.innerHTML = head + '<section class="wrap ct-empty"><span class="ct-empty-ico">' + icon('heart') + '</span><h2>Your wishlist is empty</h2><p>Tap the heart on any bottle to save it here for later.</p>' +
          '<a class="btn-red" href="' + U.coll('all') + '">Explore Products</a></section>' + carousel(U, 'Best Sellers', bestSellers([]));
        U.initCarousels(root); return;
      }
      var buyable = list.filter(function (p) { return p.stock !== 'out-of-stock'; });
      root.innerHTML = head +
        '<section class="wrap wl-body"><div class="wl-bar"><p>Saved on this device. ' + '<a href="' + U.url('pages/account.html#register') + '">Create an account</a> to keep your list everywhere.</p>' +
          '<div class="wl-actions">' + (buyable.length ? '<button class="btn-red" type="button" data-wl-all>Add All To Cart</button>' : '') + '<button class="wl-clear" type="button" data-wl-clear>Clear wishlist</button></div></div>' +
          '<div class="cgrid">' + list.map(function (p) { return U.card(p); }).join('') + '</div></section>' +
        carousel(U, 'You may also like', bestSellers(w));
      U.initCarousels(root);
    }
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-wl-all]')) {
        var n = 0; U.wish().forEach(function (id) { var p = U.byId(id); if (p.stock !== 'out-of-stock') { U.addToCart(id, 1); n++; } });
        U.toast(n + ' item' + (n > 1 ? 's' : '') + ' added to cart'); return;
      }
      if (e.target.closest('[data-wl-clear]')) { U.wish().forEach(function (id) { U.toggleWish(id); }); }
    });
    document.addEventListener('ablo:wish', function () { var y = scrollY; render(); window.scrollTo(0, y); });
    render();
  };

  /* ======================================================================
     ACCOUNT (login / register / recover)
     ====================================================================== */
  WC.pages.account = function () {
    var U = WC.ui, esc = U.esc, icon = U.icon;
    var root = document.querySelector('[data-page-root]'); if (!root) return;
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function field(type, name, label, extra) {
      var id = 'ac-' + name, pw = type === 'password';
      return '<div class="ac-field' + (pw ? ' has-eye' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label>' +
        '<input id="' + id + '" name="' + name + '" type="' + type + '" placeholder="' + label + '" ' + (extra || '') + '>' +
        (pw ? '<button type="button" class="ac-eye" aria-label="Show password" aria-pressed="false" data-eye>' + icon('eye') + '</button>' : '') + '</div>';
    }
    var views = {
      login: '<h1 class="ac-h">Login to your account</h1><form class="ac-form" novalidate data-ac="login">' +
        field('email', 'email', 'Email address', 'autocomplete="email" required') + field('password', 'password', 'Password', 'autocomplete="current-password" required') +
        '<p class="ac-err" role="alert"></p><button class="btn-red ac-submit" type="submit">Login</button></form>' +
        '<a class="ac-link" href="#recover">Forgot Your Password?</a><hr><p class="ac-alt">Not signed up yet?</p><a class="ac-outline" href="#register">Sign Up</a>',
      register: '<h1 class="ac-h">Register an account</h1><form class="ac-form" novalidate data-ac="register">' +
        field('text', 'first', 'First Name', 'autocomplete="given-name" required') + field('text', 'last', 'Last Name', 'autocomplete="family-name" required') +
        field('email', 'email', 'Email address', 'autocomplete="email" required') + field('password', 'password', 'Password (8+ characters)', 'autocomplete="new-password" minlength="8" required') +
        '<label class="ac-check"><input type="checkbox" name="age" required> <span>I confirm I am ' + U.store.legalAge + ' years of age or older.</span></label>' +
        '<label class="ac-check"><input type="checkbox" name="news"> <span>Email me new arrivals and member offers.</span></label>' +
        '<p class="ac-err" role="alert"></p><button class="btn-red ac-submit" type="submit">Register</button></form>' +
        '<hr><p class="ac-alt">Already have an account?</p><a class="ac-outline" href="#login">Sign In</a>',
      recover: '<h1 class="ac-h">Reset your password</h1><p class="ac-sub">Enter your email and we’ll send you a link to reset your password.</p><form class="ac-form" novalidate data-ac="recover">' +
        field('email', 'email', 'Email address', 'autocomplete="email" required') +
        '<p class="ac-err" role="alert"></p><button class="btn-red ac-submit" type="submit">Send Reset Link</button></form><a class="ac-link" href="#login">Back to login</a>'
    };

    root.innerHTML = '<section class="ac">' +
      '<div class="ac-slider" aria-roledescription="carousel" aria-label="Member benefits">' +
        SLIDES.map(function (s, i) {
          return '<div class="ac-slide' + (i ? '' : ' is-on') + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + SLIDES.length + '"' + (i ? ' aria-hidden="true"' : '') + ' style="--bg:url(\'' + new URL(U.url('assets/images/banners/collection-' + s[2] + '.jpg'), location.href).href + '\')">' +
            '<div class="ac-copy"><h2>' + esc(s[0]) + '</h2><p>' + esc(s[1]) + '</p></div></div>';
        }).join('') +
        '<div class="ac-ctrl"><div class="ac-dots">' + SLIDES.map(function (s, i) { return '<button type="button" aria-label="Show slide ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + ' data-ac-dot="' + i + '"></button>'; }).join('') + '</div>' +
          '<button class="ac-arrow" type="button" aria-label="Previous slide" data-ac-step="-1">' + icon('left') + '</button><button class="ac-arrow" type="button" aria-label="Next slide" data-ac-step="1">' + icon('right') + '</button></div>' +
      '</div>' +
      '<div class="ac-panel"><div class="ac-box" data-ac-box></div></div></section>';

    var box = root.querySelector('[data-ac-box]');
    function show() {
      var v = location.hash.replace('#', ''); if (!views[v]) v = 'login';
      box.innerHTML = views[v];
      document.title = { login: 'Login', register: 'Create Account', recover: 'Reset Password' }[v] + ' | AB Liquor Outlet';
    }
    window.addEventListener('hashchange', function () { show(); var f = box.querySelector('input'); f && f.focus(); });
    show();

    function submitAccount(form, kind) {
      // [PLACEHOLDER] Connect to the real customer-account service here. Nothing is stored.
      var ok = form.querySelector('.ac-err');
      ok.classList.add('is-ok'); ok.textContent = kind === 'recover' ? TEXT.recoverSent : TEXT.accountSoon;
      form.querySelectorAll('input[name=password]').forEach(function (i) { i.value = ''; });
    }
    box.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, kind = f.dataset.ac, err = f.querySelector('.ac-err'), bad = null, msg = '';
      err.classList.remove('is-ok');
      f.querySelectorAll('input').forEach(function (i) { i.removeAttribute('aria-invalid'); });
      var v = function (n) { var i = f.elements[n]; return i ? (i.type === 'checkbox' ? i.checked : i.value.trim()) : ''; };
      if (kind === 'register' && !v('first')) { bad = 'first'; msg = 'Please enter your first name.'; }
      else if (kind === 'register' && !v('last')) { bad = 'last'; msg = 'Please enter your last name.'; }
      else if (!EMAIL.test(v('email'))) { bad = 'email'; msg = 'Please enter a valid email address.'; }
      else if (kind !== 'recover' && !v('password')) { bad = 'password'; msg = 'Please enter your password.'; }
      else if (kind === 'register' && v('password').length < 8) { bad = 'password'; msg = 'Password must be at least 8 characters.'; }
      else if (kind === 'register' && !v('age')) { bad = 'age'; msg = 'You must be ' + U.store.legalAge + ' or older to create an account.'; }
      if (bad) { err.textContent = msg; f.elements[bad].setAttribute('aria-invalid', 'true'); f.elements[bad].focus(); return; }
      submitAccount(f, kind);
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-eye]'); if (!b) return;
      var i = b.parentElement.querySelector('input'), on = i.type === 'password';
      i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); b.innerHTML = icon(on ? 'eyeoff' : 'eye');
    });

    // slider
    var slides = root.querySelectorAll('.ac-slide'), dots = root.querySelectorAll('[data-ac-dot]'), cur = 0, timer;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function go(n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-on', i === cur); s.setAttribute('aria-hidden', i !== cur); });
      dots.forEach(function (d, i) { d.toggleAttribute('aria-current', i === cur); });
    }
    function auto() { clearInterval(timer); if (!still) timer = setInterval(function () { go(cur + 1); }, 6000); }
    root.querySelector('.ac-slider').addEventListener('click', function (e) {
      var d = e.target.closest('[data-ac-dot]'), s = e.target.closest('[data-ac-step]');
      if (d) { go(+d.dataset.acDot); auto(); } if (s) { go(cur + +s.dataset.acStep); auto(); }
    });
    auto();
  };
})(window.WC);
