/*
 * AB Liquor Outlet (ABLO) — About, Contact and FAQ pages.
 * Page text lives in the HTML files (pages/about.html, contact.html, faq.html).
 * Store addresses, phone numbers and hours come from STORE in assets/js/cc.js,
 * so they only need editing in one place.
 */
(function (WC) {
  'use strict';
  WC.pages = WC.pages || {};

  /* ---------- Store cards (Contact page) ---------- */
  function storeCards(U) {
    var el = document.querySelector('[data-stores]'); if (!el) return;
    var esc = U.esc, icon = U.icon;
    el.innerHTML = U.store.stores.map(function (s, i) {
      var q = encodeURIComponent(s.address.replace(/\[|\]/g, '') + ' AB Liquor Outlet');
      var tel = String(s.phone).replace(/[^\d+]/g, '');
      return '<article class="st-card">' +
        '<div class="st-map"><span class="st-pin">' + icon('pin') + '</span><b>ABLO ' + (i === 0 ? 'Store 1' : 'Store ' + (i + 1)) + '</b>' +
          '<a class="st-dir" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">Get Directions' + icon('arrow') + '</a></div>' +
        '<div class="st-body"><h3>' + esc(s.address.split(',')[0]) + '</h3>' +
          '<dl><div><dt>Address</dt><dd>' + esc(s.address) + '</dd></div>' +
          '<div><dt>Call us</dt><dd>' + (tel.length > 6 ? '<a href="tel:' + tel + '">' + esc(s.phone) + '</a>' : esc(s.phone)) + '</dd></div></dl>' +
          '<div class="st-hours"><p>' + icon('clock') + 'Store hours</p><ul>' + s.hours.map(function (h) { return '<li><span>' + esc(h[0]) + '</span><span>' + esc(h[1]) + '</span></li>'; }).join('') + '</ul></div>' +
        '</div></article>';
    }).join('');
  }

  /* ---------- Contact form ----------
     There is no mail server connected yet, so a valid form opens the visitor's own email
     app with the message filled in, addressed to STORE.email. */
  function contactForm(U) {
    var f = document.querySelector('[data-contact-form]'); if (!f) return;
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var out = f.querySelector('[data-cf-msg]');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return f.elements[n].value.trim(); }, bad = null, msg = '';
      f.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
      out.className = 'cf-msg';
      if (!v('name')) { bad = 'name'; msg = 'Please enter your name.'; }
      else if (!EMAIL.test(v('email'))) { bad = 'email'; msg = 'Please enter a valid email address.'; }
      else if (!v('subject')) { bad = 'subject'; msg = 'Please choose a subject.'; }
      else if (v('message').length < 10) { bad = 'message'; msg = 'Please write a short message (at least 10 characters).'; }
      if (bad) { out.textContent = msg; out.classList.add('is-err'); f.elements[bad].setAttribute('aria-invalid', 'true'); f.elements[bad].focus(); return; }
      var to = U.store.email;
      if (!EMAIL.test(to)) {
        out.classList.add('is-ok');
        out.textContent = 'Thanks, ' + v('name') + '! Our contact email is being set up — for now please call either store and we’ll be happy to help.';
        return;
      }
      var body = v('message') + '\n\n— ' + v('name') + ' (' + v('email') + ')' + (v('phone') ? '\nPhone: ' + v('phone') : '');
      location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('[Website] ' + v('subject')) + '&body=' + encodeURIComponent(body);
      out.classList.add('is-ok');
      out.textContent = 'Your email app should open with your message ready to send. If it doesn’t, email us at ' + to + '.';
    });
  }

  /* ---------- FAQ topics ---------- */
  function faq() {
    var nav = document.querySelector('[data-faq-nav]'); if (!nav) return;
    var btns = nav.querySelectorAll('[data-topic]'), panels = document.querySelectorAll('[data-faq-panel]');
    function show(id, focus) {
      var found = false;
      btns.forEach(function (b) { var on = b.dataset.topic === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { found = true; if (focus) b.focus(); } });
      if (!found) return show(btns[0].dataset.topic, focus);
      panels.forEach(function (p) {
        var on = p.dataset.faqPanel === id; p.hidden = !on;
        if (on) p.querySelectorAll('details').forEach(function (d, i) { d.open = i === 0; });
      });
    }
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-topic]'); if (!b) return;
      show(b.dataset.topic); history.replaceState(null, '', '#' + b.dataset.topic);
      if (window.innerWidth < 1025) document.querySelector('.faq-list').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    nav.addEventListener('keydown', function (e) {
      var list = [].slice.call(btns), i = list.indexOf(document.activeElement); if (i < 0) return;
      var n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (n == null) return; e.preventDefault(); n = (n + list.length) % list.length; show(list[n].dataset.topic, true);
    });
    // one question open at a time within a topic
    document.querySelectorAll('.faq-list details').forEach(function (d) {
      d.addEventListener('toggle', function () { if (d.open) d.parentElement.querySelectorAll('details').forEach(function (o) { if (o !== d) o.open = false; }); });
    });
    show(location.hash.replace('#', '') || btns[0].dataset.topic);
    window.addEventListener('hashchange', function () { show(location.hash.replace('#', '')); });
  }

  // ---- Brands: product counts + category filter ----
  function brands() {
    var grid = document.querySelector('[data-br-grid]'); if (!grid) return;
    var cards = [].slice.call(grid.querySelectorAll('.br-card')), sum = document.querySelector('[data-br-sum]');
    cards.forEach(function (c) {
      var n = (WC.products || []).filter(function (p) { return p.brand === c.dataset.brand; }).length;
      var el = c.querySelector('[data-brand-count]'); if (el) el.textContent = n + (n === 1 ? ' product' : ' products');
    });
    var chips = [].slice.call(document.querySelectorAll('.br-chip'));
    function apply(g) {
      var shown = 0;
      chips.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.group === g)); });
      cards.forEach(function (c) { var on = g === 'all' || c.dataset.group === g; c.hidden = !on; if (on) shown++; });
      if (sum) sum.textContent = 'Showing ' + shown + ' brand' + (shown === 1 ? '' : 's');
    }
    chips.forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.group); history.replaceState(null, '', b.dataset.group === 'all' ? location.pathname : '#' + b.dataset.group); }); });
    function fromHash() { var h = location.hash.replace('#', ''); apply(chips.some(function (b) { return b.dataset.group === h; }) ? h : 'all'); }
    fromHash(); window.addEventListener('hashchange', fromHash);
  }

  // ---- Policy pages: highlight the section in view in the side menu ----
  function policyToc() {
    var links = [].slice.call(document.querySelectorAll('[data-toc] a')); if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.removeAttribute('aria-current'); }); var a = map[e.target.id]; if (a) a.setAttribute('aria-current', 'true'); } });
    }, { rootMargin: '-200px 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  WC.pages.brands = function () { brands(); };
  WC.pages.policy = function () { policyToc(); };

  WC.pages.about = function () { /* static page */ };
  WC.pages.contact = function () { storeCards(WC.ui); contactForm(WC.ui); };
  WC.pages.faq = function () { faq(); };
})(window.WC);
