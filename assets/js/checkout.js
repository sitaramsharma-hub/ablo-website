/* ABLO checkout page (pages/checkout.html)
 *
 * Collects contact, pickup/delivery, age (date of birth) and payment choice,
 * and shows an order summary with GST, Alberta bottle deposit and delivery.
 *
 * There is no online payment yet: customers pay at pickup or on delivery,
 * after their ID is checked. No card details are collected on this page.
 *
 * [PLACEHOLDER] submitOrder() below is where a real order system plugs in
 * (e.g. a PHP script on Hostinger, Shopify, or an ordering service).
 * Until then it opens the customer's email app addressed to STORE.email,
 * or, if no store email is set, asks them to call to confirm.
 */
(function (WC) {
  WC.pages = WC.pages || {};

  var TEXT = {
    // [PLACEHOLDER] Wording on the confirmation screen.
    sentEmail: 'Your email app has opened with your order filled in. Press Send to submit it, and we’ll call you to confirm.',
    noEmail: 'Online ordering is being connected. To confirm this order, please call the store below and quote your order number.',
    payNote: 'No payment is taken online. You’ll pay when you collect your order or when it’s delivered, after we check your ID.'
  };
  var WINDOWS = [['12:00', '12pm – 2pm'], ['14:00', '2pm – 4pm'], ['16:00', '4pm – 6pm'], ['18:00', '6pm – 8pm']];

  WC.pages.checkout = function () {
    var U = WC.ui, esc = U.esc, icon = U.icon, money = U.money, S = U.store;
    var root = document.querySelector('[data-checkout-root]'); if (!root) return;
    var saved = sessionStorage.getItem('ablo_method') || 'pickup-0';
    var mode = saved === 'delivery' ? 'delivery' : 'pickup';
    var storeIdx = /^pickup-(\d+)$/.test(saved) ? Math.min(+saved.split('-')[1], S.stores.length - 1) : 0;
    var draft = {}; try { draft = JSON.parse(sessionStorage.getItem('ablo_checkout') || '{}'); } catch (e) { /* ignore */ }

    function lines() { return U.cart().map(function (l) { var p = U.byId(l.id); return p ? { p: p, qty: l.qty } : null; }).filter(Boolean); }
    function ml(p) { var m = String(p.size).match(/([\d.]+)\s*(ml|l)\b/i); if (!m) return 750; return /l$/i.test(m[2]) && !/ml/i.test(m[2]) ? +m[1] * 1000 : +m[1]; }
    function totals() {
      var L = lines(), sub = 0, dep = 0, items = 0;
      L.forEach(function (x) { sub += x.p.price * x.qty; items += x.qty; dep += x.qty * (ml(x.p) > 1000 ? S.deposit.large : S.deposit.small); });
      var fee = 0, feeKnown = true;
      if (mode === 'delivery' && sub < S.freeDelivery) { if (typeof S.deliveryFee === 'number') fee = S.deliveryFee; else feeKnown = false; }
      var gst = Math.round((sub + fee) * S.gst * 100) / 100;
      return { L: L, sub: sub, dep: Math.round(dep * 100) / 100, fee: fee, feeKnown: feeKnown, gst: gst, total: sub + fee + gst + dep, items: items };
    }
    function days() {
      var out = [], d = new Date();
      for (var i = 0; i < 7; i++) {
        var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
        var label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : x.toLocaleDateString('en-CA', { weekday: 'long' });
        out.push([x.toISOString().slice(0, 10), label + ', ' + x.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })]);
      }
      return out;
    }
    function field(name, label, attrs, opt) {
      var v = draft[name] != null ? ' value="' + esc(draft[name]) + '"' : '';
      return '<label class="co-field' + (opt && opt.wide ? ' is-wide' : '') + '"><span>' + label + (opt && opt.optional ? ' <small>(optional)</small>' : '') + '</span><input name="' + name + '"' + v + ' ' + (attrs || '') + '></label>';
    }

    function summaryHtml(t) {
      var rows = t.L.map(function (x) {
        return '<li><span class="co-thumb"><img src="' + U.url(x.p.image) + '" alt="" width="64" height="64"><b>' + x.qty + '</b></span>' +
          '<span class="co-li-name">' + esc(x.p.name) + '<small>' + esc(String(x.p.size).replace(/ ?ml/i, ' mL')) + '</small></span><span class="co-li-price">' + money(x.p.price * x.qty) + '</span></li>';
      }).join('');
      var feeText = mode === 'pickup' ? 'Free' : t.sub >= S.freeDelivery ? 'Free' : t.feeKnown ? money(t.fee) : 'Confirmed by phone';
      var left = S.freeDelivery - t.sub;
      return '<ul class="co-lines">' + rows + '</ul>' +
        (mode === 'delivery' && left > 0 ? '<p class="co-free">' + icon('truck') + '<span>Add <b>' + money(left) + '</b> more for free delivery. <a href="' + U.coll('all') + '">Keep shopping</a></span></p>' : '') +
        '<dl class="co-tot">' +
          '<div><dt>Subtotal <small>(' + t.items + ' item' + (t.items === 1 ? '' : 's') + ')</small></dt><dd>' + money(t.sub) + '</dd></div>' +
          '<div><dt>' + (mode === 'pickup' ? 'Pickup' : 'Delivery') + '</dt><dd>' + feeText + '</dd></div>' +
          '<div><dt>GST (5%)</dt><dd>' + money(t.gst) + '</dd></div>' +
          '<div><dt>Bottle deposit <button type="button" class="co-tip" aria-label="About the bottle deposit" data-tip>?</button></dt><dd>' + money(t.dep) + '</dd></div>' +
          '<p class="co-tip-txt" data-tip-txt hidden>Alberta adds a refundable deposit to every drink container: 10¢ for 1 L or less, 25¢ for over 1 L. You get it back when you return your empties to a bottle depot.</p>' +
          '<div class="co-grand"><dt>Total</dt><dd><small>CAD</small> ' + money(t.total) + '</dd></div>' +
        '</dl>' +
        (!t.feeKnown && mode === 'delivery' ? '<p class="co-fine">The delivery fee for orders under ' + money(S.freeDelivery) + ' will be confirmed when we call you. Total shown excludes it.</p>' : '');
    }
    function refreshSummary() {
      var t = totals();
      root.querySelectorAll('[data-co-summary]').forEach(function (el) { el.innerHTML = summaryHtml(t); });
      root.querySelectorAll('[data-co-total]').forEach(function (el) { el.textContent = money(t.total); });
      var b = root.querySelector('[data-co-place]'); if (b) b.lastChild.textContent = (mode === 'pickup' ? 'Place pickup order · ' : 'Place delivery order · ') + money(t.total);
    }
    function timeOptions(day, asap) {
      var today = day === days()[0][0], now = new Date(), h = now.getHours() + now.getMinutes() / 60;
      var o = WINDOWS.filter(function (w) { return !today || parseInt(w[0], 10) > h + 1; }).map(function (w) { return '<option value="' + w[0] + '">' + w[1] + '</option>'; }).join('');
      var first = today && h < 20 ? '<option value="asap">' + asap + '</option>' : '';
      return first + o || '<option value="">No times left today — choose another day</option>';
    }

    function render() {
      var t = totals();
      if (!t.L.length) {
        root.innerHTML = '<section class="wrap co-empty"><span class="ct-empty-ico">' + icon('cart') + '</span><h1>Your cart is empty</h1><p>Add a few bottles to your cart, then come back here to check out.</p><a class="btn-red" href="' + U.coll('all') + '">Start Shopping</a></section>';
        return;
      }
      var dd = days(), dayOpts = dd.map(function (d) { return '<option value="' + d[0] + '">' + esc(d[1]) + '</option>'; }).join('');
      var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      var stores = S.stores.map(function (st, i) {
        return '<label class="co-opt"><input type="radio" name="store" value="' + i + '"' + (i === storeIdx ? ' checked' : '') + '><span class="co-opt-in">' + icon('store') + '<span><b>ABLO Store ' + (i + 1) + '</b><small>' + esc(st.address) + '</small><small>' + esc(st.hours.map(function (h) { return h[0].replace('Monday to Thursday', 'Mon–Thu').replace('Friday & Saturday', 'Fri–Sat').replace('Sunday', 'Sun') + ' ' + h[1]; }).join(' · ')) + '</small></span><em>Free</em></span></label>';
      }).join('');

      root.innerHTML =
        '<details class="co-mob-sum"><summary><span>' + icon('cart') + ' Show order summary ' + icon('down') + '</span><b data-co-total>' + money(t.total) + '</b></summary><div class="co-mob-in" data-co-summary></div></details>' +
        '<div class="co-grid">' +
        '<form class="co-main" novalidate data-co-form>' +
          '<nav class="co-steps" aria-label="Checkout steps"><ol><li><a href="cart.html">Cart</a></li><li aria-current="step">Details</li><li>Confirmation</li></ol></nav>' +
          '<h1 class="co-title">Checkout</h1>' +

          '<section class="co-sec" aria-labelledby="co-h-contact"><div class="co-sec-h"><h2 id="co-h-contact"><i>1</i>Contact</h2><a href="account.html">Have an account? Sign in</a></div>' +
            '<div class="co-row">' + field('email', 'Email', 'type="email" autocomplete="email" required', { wide: true }) + '</div>' +
            '<div class="co-row">' + field('firstName', 'First name', 'autocomplete="given-name" required') + field('lastName', 'Last name', 'autocomplete="family-name" required') + '</div>' +
            '<div class="co-row">' + field('phone', 'Phone', 'type="tel" autocomplete="tel" required placeholder="(403) 555-0123"', { wide: true }) + '</div>' +
            '<label class="co-check"><input type="checkbox" name="news"' + (draft.news ? ' checked' : '') + '><span>Email me with news and offers</span></label>' +
          '</section>' +

          '<section class="co-sec" aria-labelledby="co-h-method"><div class="co-sec-h"><h2 id="co-h-method"><i>2</i>Pickup or delivery</h2></div>' +
            '<div class="co-toggle" role="radiogroup" aria-label="Pickup or delivery">' +
              '<label><input type="radio" name="mode" value="pickup"' + (mode === 'pickup' ? ' checked' : '') + '><span>' + icon('store') + '<b>Store pickup</b><small>Free · ready in about 1 hour</small></span></label>' +
              '<label><input type="radio" name="mode" value="delivery"' + (mode === 'delivery' ? ' checked' : '') + '><span>' + icon('truck') + '<b>Local delivery</b><small>Same day in Calgary · free over ' + money(S.freeDelivery) + '</small></span></label>' +
            '</div>' +
            '<div class="co-pane" data-pane="pickup"' + (mode === 'pickup' ? '' : ' hidden') + '>' +
              '<p class="co-label">Choose a store</p><div class="co-opts">' + stores + '</div>' +
              '<div class="co-row"><label class="co-field"><span>Pickup day</span><select name="pickupDay" data-day="pickup">' + dayOpts + '</select></label><label class="co-field"><span>Pickup time</span><select name="pickupTime" data-time="pickup">' + timeOptions(dd[0][0], 'As soon as it’s ready (about 1 hour)') + '</select></label></div>' +
            '</div>' +
            '<div class="co-pane" data-pane="delivery"' + (mode === 'delivery' ? '' : ' hidden') + '>' +
              '<div class="co-row">' + field('address', 'Street address', 'autocomplete="address-line1" data-req-delivery', { wide: true }) + '</div>' +
              '<div class="co-row">' + field('unit', 'Apartment, suite, buzzer', 'autocomplete="address-line2"', { optional: true, wide: true }) + '</div>' +
              '<div class="co-row co-row-3"><label class="co-field"><span>City</span><input name="city" value="Calgary" readonly aria-describedby="co-city-note"></label><label class="co-field"><span>Province</span><input name="province" value="Alberta" readonly></label>' + field('postal', 'Postal code', 'autocomplete="postal-code" data-req-delivery placeholder="T2P 1A1" maxlength="7"') + '</div>' +
              '<p class="co-fine" id="co-city-note">We deliver within Calgary only.</p>' +
              '<div class="co-row"><label class="co-field"><span>Delivery day</span><select name="deliveryDay" data-day="delivery">' + dayOpts + '</select></label><label class="co-field"><span>Delivery time</span><select name="deliveryTime" data-time="delivery">' + timeOptions(dd[0][0], 'As soon as possible (today)') + '</select></label></div>' +
              '<p class="co-info">' + icon('idcard') + '<span>Someone aged ' + S.legalAge + '+ must be home to show valid photo ID. We can’t leave alcohol unattended.</span></p>' +
            '</div>' +
          '</section>' +

          '<section class="co-sec" aria-labelledby="co-h-age"><div class="co-sec-h"><h2 id="co-h-age"><i>3</i>Age verification</h2></div>' +
            '<p class="co-sub">You must be ' + S.legalAge + ' or older to buy alcohol in Alberta. Please enter your date of birth.</p>' +
            '<fieldset class="co-dob" aria-describedby="co-dob-note"><legend class="sr-only">Date of birth</legend>' +
              '<label class="co-field"><span>Day</span><input name="dobD" inputmode="numeric" maxlength="2" placeholder="DD" autocomplete="bday-day"></label>' +
              '<label class="co-field"><span>Month</span><select name="dobM" autocomplete="bday-month"><option value="">Month</option>' + months.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + '</option>'; }).join('') + '</select></label>' +
              '<label class="co-field"><span>Year</span><input name="dobY" inputmode="numeric" maxlength="4" placeholder="YYYY" autocomplete="bday-year"></label>' +
            '</fieldset>' +
            '<p class="co-fine" id="co-dob-note">We only use this to confirm your age. Valid government-issued photo ID will be checked at pickup or delivery.</p>' +
          '</section>' +

          '<section class="co-sec" aria-labelledby="co-h-pay"><div class="co-sec-h"><h2 id="co-h-pay"><i>4</i>Payment</h2></div>' +
            '<p class="co-info co-info-pay">' + icon('lock') + '<span>' + esc(TEXT.payNote) + '</span></p>' +
            '<div class="co-opts">' +
              '<label class="co-opt"><input type="radio" name="pay" value="Debit or credit card"' + (draft.pay !== 'Cash' ? ' checked' : '') + '><span class="co-opt-in">' + icon('idcard') + '<span><b>Debit or credit card</b><small>Tap, chip or swipe — Visa, Mastercard, Amex, Interac debit</small></span></span></label>' +
              '<label class="co-opt"><input type="radio" name="pay" value="Cash"' + (draft.pay === 'Cash' ? ' checked' : '') + '><span class="co-opt-in">' + icon('piggy') + '<span><b>Cash</b><small>Exact change appreciated for deliveries</small></span></span></label>' +
            '</div>' +
          '</section>' +

          '<section class="co-sec" aria-labelledby="co-h-note"><div class="co-sec-h"><h2 id="co-h-note"><i>5</i>Order note <small>(optional)</small></h2></div>' +
            '<label class="co-field is-wide"><span class="sr-only">Order note</span><textarea name="note" rows="3" placeholder="Gift message, delivery instructions, substitutions…">' + esc(sessionStorage.getItem('ablo_note') || '') + '</textarea></label>' +
          '</section>' +

          '<label class="co-check co-agree"><input type="checkbox" name="agree"><span>I confirm I am ' + S.legalAge + ' or older, and I agree to the <a href="terms.html" target="_blank">Terms</a>, <a href="shipping.html" target="_blank">Delivery</a> and <a href="returns.html" target="_blank">Returns</a> policies.</span></label>' +
          '<div class="co-err" data-co-err role="alert" tabindex="-1"></div>' +
          '<div class="co-actions"><a class="co-back" href="cart.html">' + icon('left') + 'Return to cart</a><button class="btn-red co-place" type="submit" data-co-place>' + icon('lock') + '<span>Place order</span></button></div>' +
        '</form>' +
        '<aside class="co-side" aria-label="Order summary"><div class="co-side-in"><h2>Order summary</h2><div data-co-summary></div></div></aside>' +
        '</div>';
      ['pickupDay', 'deliveryDay'].forEach(function (n) { var s = root.querySelector('[name=' + n + ']'); if (draft[n] && s.querySelector('option[value="' + draft[n] + '"]')) { s.value = draft[n]; syncTimes(s); } });
      ['pickupTime', 'deliveryTime', 'dobM'].forEach(function (n) { var s = root.querySelector('[name=' + n + ']'); if (draft[n] && s.querySelector('option[value="' + draft[n] + '"]')) s.value = draft[n]; });
      ['dobD', 'dobY'].forEach(function (n) { if (draft[n]) root.querySelector('[name=' + n + ']').value = draft[n]; });
      refreshSummary();
    }

    function syncTimes(daySel) {
      var kind = daySel.dataset.day, ts = root.querySelector('[data-time=' + kind + ']');
      ts.innerHTML = timeOptions(daySel.value, kind === 'pickup' ? 'As soon as it’s ready (about 1 hour)' : 'As soon as possible (today)');
    }
    function saveDraft() {
      var f = root.querySelector('[data-co-form]'); if (!f) return;
      var d = {};
      ['email', 'firstName', 'lastName', 'phone', 'address', 'unit', 'postal', 'pickupDay', 'pickupTime', 'deliveryDay', 'deliveryTime', 'dobD', 'dobM', 'dobY'].forEach(function (n) { if (f.elements[n]) d[n] = f.elements[n].value; });
      d.news = f.elements.news.checked; d.pay = (f.querySelector('[name=pay]:checked') || {}).value;
      draft = d; sessionStorage.setItem('ablo_checkout', JSON.stringify(d));
      sessionStorage.setItem('ablo_note', f.elements.note.value);
      sessionStorage.setItem('ablo_method', mode === 'delivery' ? 'delivery' : 'pickup-' + storeIdx);
    }

    function age(d, m, y) {
      var b = new Date(y, m - 1, d); if (b.getFullYear() !== y || b.getMonth() !== m - 1 || b.getDate() !== d) return -1;
      var n = new Date(), a = n.getFullYear() - y; if (n.getMonth() < m - 1 || (n.getMonth() === m - 1 && n.getDate() < d)) a--; return a;
    }
    function validate(f) {
      var errs = [], v = function (n) { return (f.elements[n] && f.elements[n].value || '').trim(); };
      f.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
      function bad(n, msg) { var el = f.elements[n]; if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true'); errs.push([n, msg]); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) bad('email', 'Enter a valid email address.');
      if (!v('firstName')) bad('firstName', 'Enter your first name.');
      if (!v('lastName')) bad('lastName', 'Enter your last name.');
      if (v('phone').replace(/\D/g, '').length < 10) bad('phone', 'Enter a phone number we can reach you on (10 digits).');
      if (mode === 'delivery') {
        if (!v('address')) bad('address', 'Enter your street address.');
        var pc = v('postal').toUpperCase().replace(/\s/g, '');
        if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(pc)) bad('postal', 'Enter a valid postal code, e.g. T2P 1A1.');
        else if (pc[0] !== 'T') bad('postal', 'Sorry, we only deliver within Calgary.');
        else f.elements.postal.value = pc.slice(0, 3) + ' ' + pc.slice(3);
        if (!v('deliveryTime')) bad('deliveryTime', 'Choose a delivery day and time.');
      } else if (!v('pickupTime')) bad('pickupTime', 'Choose a pickup day and time.');
      var d = parseInt(v('dobD'), 10), m = parseInt(v('dobM'), 10), y = parseInt(v('dobY'), 10), a = (d && m && y && y > 1900) ? age(d, m, y) : -1;
      if (a < 0) { bad('dobD', 'Enter a valid date of birth.'); f.elements.dobM.setAttribute('aria-invalid', 'true'); f.elements.dobY.setAttribute('aria-invalid', 'true'); }
      else if (a < S.legalAge) bad('dobY', 'Sorry, you must be ' + S.legalAge + ' or older to place an order.');
      if (!f.elements.agree.checked) bad('agree', 'Please confirm your age and agree to our policies.');
      return errs;
    }

    function orderText(o) {
      var t = o.totals, L = [];
      L.push('Order ' + o.ref + ' — ' + (o.mode === 'pickup' ? 'STORE PICKUP' : 'DELIVERY'));
      L.push(''); L.push('Name: ' + o.name); L.push('Email: ' + o.email); L.push('Phone: ' + o.phone);
      L.push(o.mode === 'pickup' ? 'Pickup at: ' + o.where : 'Deliver to: ' + o.where);
      L.push('When: ' + o.when); L.push('Payment: ' + o.pay + ' (pay at ' + (o.mode === 'pickup' ? 'pickup' : 'delivery') + ')');
      L.push(''); t.L.forEach(function (x) { L.push(x.qty + ' x ' + x.p.name + ' (' + x.p.size + ', SKU ' + x.p.sku + ') — ' + money(x.p.price * x.qty)); });
      L.push(''); L.push('Subtotal: ' + money(t.sub)); L.push((o.mode === 'pickup' ? 'Pickup' : 'Delivery') + ': ' + (o.mode === 'pickup' || t.fee === 0 && t.feeKnown ? 'Free' : t.feeKnown ? money(t.fee) : 'to be confirmed'));
      L.push('GST: ' + money(t.gst)); L.push('Bottle deposit: ' + money(t.dep)); L.push('Total: ' + money(t.total) + ' CAD');
      if (o.note) { L.push(''); L.push('Note: ' + o.note); }
      L.push(''); L.push('Customer confirmed they are ' + S.legalAge + '+ (DOB entered). ID to be checked at handover.');
      return L.join('\n');
    }

    // [PLACEHOLDER] Replace with a real order submission when available.
    function submitOrder(o) {
      var hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.email || '');
      if (hasEmail) location.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('[Website order] ' + o.ref + ' — ' + o.name) + '&body=' + encodeURIComponent(orderText(o));
      return { sent: hasEmail };
    }

    function confirmation(o, res) {
      var t = o.totals, st = o.mode === 'pickup' ? S.stores[o.storeIdx] : S.stores[0];
      var tel = String(st.phone).replace(/[^\d+]/g, '');
      root.innerHTML = '<section class="wrap co-done" aria-labelledby="co-done-h">' +
        '<nav class="co-steps" aria-label="Checkout steps"><ol><li>Cart</li><li>Details</li><li aria-current="step">Confirmation</li></ol></nav>' +
        '<div class="co-done-grid"><div>' +
          '<span class="co-done-ico">' + icon('bag') + '</span>' +
          '<p class="co-ref">Order ' + esc(o.ref) + '</p>' +
          '<h1 id="co-done-h" tabindex="-1">Thank you, ' + esc(o.first) + '!</h1>' +
          '<p class="co-done-lead">' + esc(res.sent ? TEXT.sentEmail : TEXT.noEmail) + '</p>' +
          (res.sent ? '' : '<p class="co-call">' + icon('phone') + '<span><b>ABLO Store ' + ((o.mode === 'pickup' ? o.storeIdx : 0) + 1) + '</b> ' + esc(st.address) + '<br>' + (tel.length >= 10 ? '<a href="tel:' + tel + '">' + esc(st.phone) + '</a>' : esc(st.phone)) + '</span></p>') +
          '<dl class="co-done-dl">' +
            '<div><dt>' + (o.mode === 'pickup' ? 'Pickup at' : 'Delivering to') + '</dt><dd>' + esc(o.where) + '</dd></div>' +
            '<div><dt>When</dt><dd>' + esc(o.when) + '</dd></div>' +
            '<div><dt>Contact</dt><dd>' + esc(o.name) + '<br>' + esc(o.email) + '<br>' + esc(o.phone) + '</dd></div>' +
            '<div><dt>Payment</dt><dd>' + esc(o.pay) + ', at ' + (o.mode === 'pickup' ? 'pickup' : 'delivery') + '</dd></div>' +
          '</dl>' +
          '<p class="co-info">' + icon('idcard') + '<span>Please have valid government-issued photo ID ready. ' + (o.mode === 'pickup' ? 'The person collecting must be ' : 'Someone at the address must be ') + S.legalAge + ' or older.</span></p>' +
          '<div class="co-done-btns">' + (res.sent ? '<button class="btn-red" type="button" data-co-resend>' + icon('mail') + 'Open email again</button>' : '') + '<button class="btn-line" type="button" data-co-print>Print order</button><a class="btn-line" href="' + U.coll('all') + '">Continue shopping</a></div>' +
        '</div><aside class="co-side-in co-done-sum"><h2>Order summary</h2>' + summaryHtml(t) + '</aside></div></section>';
      root.querySelector('[data-co-print]').addEventListener('click', function () { window.print(); });
      var r = root.querySelector('[data-co-resend]'); r && r.addEventListener('click', function () { submitOrder(o); });
      window.scrollTo(0, 0); root.querySelector('#co-done-h').focus();
    }

    root.addEventListener('change', function (e) {
      var el = e.target;
      if (el.name === 'mode') {
        mode = el.value;
        root.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.dataset.pane !== mode; });
        refreshSummary();
      }
      if (el.name === 'store') storeIdx = +el.value;
      if (el.dataset.day) syncTimes(el);
      if (el.getAttribute('aria-invalid')) el.removeAttribute('aria-invalid');
      saveDraft();
    });
    root.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') && e.target.value) e.target.removeAttribute('aria-invalid'); saveDraft(); });
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-tip]')) root.querySelectorAll('[data-tip-txt]').forEach(function (x) { x.hidden = !x.hidden; });
    });
    root.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, box = root.querySelector('[data-co-err]'), errs = validate(f);
      if (errs.length) {
        box.innerHTML = '<b>Please fix the following:</b><ul>' + errs.map(function (x) { return '<li><a href="#" data-goto="' + x[0] + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ul>';
        box.classList.add('is-on'); box.focus();
        return;
      }
      box.classList.remove('is-on'); box.innerHTML = '';
      var v = function (n) { return (f.elements[n].value || '').trim(); };
      var sel = function (n) { var s = f.elements[n]; return s.options[s.selectedIndex].text; };
      var st = S.stores[storeIdx], d = new Date();
      var o = {
        ref: 'ABLO-' + d.getFullYear().toString().slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
        mode: mode, storeIdx: storeIdx, first: v('firstName'), name: v('firstName') + ' ' + v('lastName'), email: v('email'), phone: v('phone'),
        where: mode === 'pickup' ? 'ABLO Store ' + (storeIdx + 1) + ', ' + st.address : v('address') + (v('unit') ? ', ' + v('unit') : '') + ', Calgary, AB ' + v('postal'),
        when: mode === 'pickup' ? sel('pickupDay') + ' — ' + sel('pickupTime') : sel('deliveryDay') + ' — ' + sel('deliveryTime'),
        pay: f.querySelector('[name=pay]:checked').value, note: v('note'), totals: totals()
      };
      confirmation(o, submitOrder(o));
    });
    root.addEventListener('click', function (e) {
      var a = e.target.closest('[data-goto]'); if (!a) return; e.preventDefault();
      var el = root.querySelector('[name=' + a.dataset.goto + ']'); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); }
    });
    document.addEventListener('ablo:cart', function () { if (root.querySelector('[data-co-form]')) { saveDraft(); render(); } });
    render();
  };
})(window.WC);
