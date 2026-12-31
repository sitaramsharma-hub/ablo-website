AB LIQUOR OUTLET (ABLO) — NEW WEBSITE (Craft Cellars-style layout)
==================================================================
PAGE 1: HOME PAGE  (index.html)

Upload the whole folder (index.html + assets/) to the hosting folder. No build step.

FILES
  index.html               Home page (all sections, top to bottom)
  assets/css/cc.css        All styles (colours/fonts are set at the top in :root)
  assets/js/cc.js          Header + mega menu, footer, cart, search, age check, sliders
  assets/js/products.js    Product catalogue (names, prices, images)
  assets/images/           Logo, product photos, bottle cut-outs, placeholder backgrounds

HOME PAGE SECTIONS (same order as the reference)
  1  Header: logo, search (with "surprise me" shuffle button), wishlist/account/cart
  2  Main menu with MEGA MENUS: SOJU WINE WHISKY SPIRITS BEER | SERVICES SPECIALS EXPLORE
     - opens on hover (tap on touch screens), closes with X, Esc or moving away
     - link columns on the left, "Discover all" button, product carousel on the right
  3  Red scrolling news ticker
  4  Hero slider (4 slides, autoplay, dots + arrows, swipe on mobile)
  5  New Arrivals carousel
  6  Shop By Brand carousel
  7  Limited Time Offers grid + Flash Sale card with live countdown + Load More
  8  ABLO Rewards banner
  9  Shop by Category tabs (Soju / Whisky / Wine / Spirits / Beer / Featured)
  10 "Explore The World Of Spirits" banner
  11 Holiday Deals (featured slider + product grid)
  12 Visit Our Stores / Gift Ideas
  13 "Shop By Spirits" carousel with dropdown (Spirits / Soju / Wine & Beer)
  14 Subscribe Today
  15 Footer (store addresses, hours, link columns, payment badges)

PLACEHOLDERS TO REPLACE
  * Store addresses, phone numbers, hours, ticker text  -> STORE settings at top of assets/js/cc.js
  * Mega menu links/columns                             -> MENU settings in assets/js/cc.js
  * Flash sale product and end date                     -> STORE.flashSale in assets/js/cc.js
                                                           (default: counts down to next Sunday 11:59pm)
  * Regular ("was") prices used for the red SAVE badges -> WC.compareAt at the end of assets/js/products.js
                                                           (these are SAMPLE numbers — set real ones or remove)
  * Rewards banner wording                              -> index.html, "Rewards banner" section
  * Store photo / spirits banner background            -> assets/images/placeholders/*.jpg (generated
                                                           from the bottle cut-outs; swap for real photos)
  * Hero, brand and promo images are built from the bottle cut-outs on colour gradients;
    real lifestyle photos can be dropped in later.
  * Social links in the footer point to "#".
  * Links to pages not built yet (collections/, products/, pages/) will work as those pages are added.

NOTES
  * The layout, section order, spacing and menu behaviour follow craftcellars.ca. Texts, logo,
    photos and brand names are ABLO's own (nothing copied from Craft Cellars).
  * Fonts: Oswald (headings/menu) and Inter (text) from Google Fonts — close free matches for
    the reference site's fonts.
  * SOJU replaces SCOTCH in the menu (ABLO's catalogue has no Scotch); BEER was added.
  * Cart is saved in the browser until a real checkout is connected.
  * Age check: 18+ (Alberta legal age), remembered after "Yes".

==================================================================
PAGE 2: COLLECTION PAGES  (collections/*.html)

  collections/all.html        Shop All (also used for search results: all.html?q=peach)
  collections/soju.html       Soju
  collections/wine.html       Wine (red + sparkling)
  collections/whisky.html     Whisky
  collections/spirits.html    Spirits (soju, rum, gin)
  collections/beer.html       Beer
  collections/champagne.html  Sparkling
  collections/gifts.html      Gift Ideas
  collections/offers.html     Special Offers (every product with a "was" price)

LAYOUT (same as the reference collection page)
  1 Banner with breadcrumb and big title
  2 Black "Shop By ... Types" carousel (tiles open the page already filtered)
  3 "Shop ..." heading, FILTER button, "Showing 1-24 out of N", Sort By
  4 4-column product grid (3 on tablets, 2 on phones), 24 per page + Load More
  5 Subscribe + footer

FILTERS (left drawer, choices apply with "Apply Filters")
  Type, Category, Price, On Sale, Brand, Country, Region, Size, Availability.
  Active filters show as removable chips. Filters and sort are kept in the page
  address, so menu links (e.g. soju.html?type=Flavoured+Soju) and shared links
  open already filtered.

TO EDIT
  * Page titles, which products a page shows, and the type tiles -> COLLS in assets/js/collection.js
  * Banner pictures -> assets/images/banners/collection-<name>.jpg (placeholders made from the
    bottle cut-outs; replace with real photos, about 1920 x 560)
  * Out-of-stock products: set  stock: 'out-of-stock'  in products.js -> card shows a pink "Sold Out"
  * The header search now opens collections/all.html with the results.

PAGE 3 - PRODUCT PAGE  (products/product.html?id=<product id>)
---------------------------------------------------------------
One page shows every product: the ?id= in the link picks the bottle from
assets/js/products.js (e.g. products/product.html?id=jinro-is-back-soju).
Every product card on the site already links here.

Sections: breadcrumb, photo with SAVE badge, name / size / description,
price, quantity + Add To Cart, Product Details and Delivery dropdowns,
grey "about" band with tasting notes and Country / Vintage-or-Alcohol /
Style box, Craft Cocktails (2 recipes per category), You may also like
carousel, and a sticky Add To Cart bar that appears when you scroll down.

Edit in assets/js/product.js:
  - DELIVERY  [PLACEHOLDER] pickup / delivery wording and timings
  - RECIPES   cocktail ideas per category
Product text (description, tasting notes, sizes, prices) comes from
assets/js/products.js. Add more photos to a product's "gallery" list and
thumbnails appear under the main photo automatically.

PAGE 4 - CART, WISHLIST & ACCOUNT  (pages/cart.html, pages/wishlist.html, pages/account.html)
---------------------------------------------------------------------------------------------
Cart: product table with quantity and remove, free-delivery progress bar,
pickup / delivery choice, order note, 18+ confirmation and Checkout Now.
Wishlist: tap the heart on any product card or product page; the header
heart shows the count. "Add All To Cart" and "Clear wishlist" on the page.
Account: login, register (pages/account.html#register) and password reset
(#recover), with the member-benefits slider on the left.

IMPORTANT - there is no online-store backend yet:
  - the cart and wishlist are saved in the shopper's own browser;
  - Checkout Now shows a "checkout coming soon - call a store" message;
  - the account forms check what is typed, then show a "coming soon"
    message. Nothing is sent or stored (passwords are never saved).
Edit those messages in TEXT at the top of assets/js/pages.js. When checkout
or customer accounts are connected (e.g. Shopify, WooCommerce), replace
checkout() and submitAccount() in the same file.

PAGE 5 - ABOUT, CONTACT & FAQ  (pages/about.html, pages/contact.html, pages/faq.html)
-------------------------------------------------------------------------------------
About: banner, scrolling highlights, Our Story, brand statement, Why Shop
With ABLO, events & corporate, What's Happening (anchors #rewards, #events,
#news used by the menu), Visit Our Stores / Gift Ideas, and a shop CTA.
Contact: intro, store cards (#hours), FAQ banner and a message form.
FAQ: 7 topics (Ordering, Pickup, Delivery, Returns, ID & Age, Gifts &
Corporate, Rewards) - link straight to one with faq.html#delivery etc.

Edit:
  - Page wording: directly in the three HTML files.
  - Store addresses, phones, hours: STORE in assets/js/cc.js (shown on the
    contact page, footer and header automatically).
  - STORE.email in assets/js/cc.js [PLACEHOLDER]: once set, the contact
    form opens the visitor's email app with the message addressed to it.
    (Ask if you want a server-side form instead - Hostinger supports PHP.)
  - The "Our Story" text and FAQ answers are written as sensible defaults;
    please have the client confirm policies (returns, delivery fee, pickup).

PAGE 6 - SHIPPING, RETURNS, PRIVACY, TERMS & BRANDS
---------------------------------------------------
pages/shipping.html, returns.html, privacy.html, terms.html share one layout:
banner, sticky "On this page" menu (highlights the section you're reading),
the policy text, and related-page links at the end.
pages/brands.html: every brand as a tile with its product count, filters
(All / Korean Soju / Canadian Craft / Wine & Sparkling, also via
brands.html#soju etc.), each tile opens that brand's products.

Edit:
  - Policy wording: directly in the HTML files. Yellow boxes marked
    [PLACEHOLDER] show details the client must supply (delivery fee, cut-off
    time, delivery area, return window, privacy contact). Delete each box
    once the real detail is filled in.
  - Have the Privacy Policy and Terms reviewed by the client (ideally with a
    legal advisor) before launch - they are a sensible starting draft.
  - "Last updated" date: top of each policy page.
  - Brands: add a tile by copying an <a class="brand-card br-card"> block in
    brands.html; data-brand must match the brand name in products.js, and
    data-group sets which filter it appears under.

PAGE 7 - CHECKOUT  (pages/checkout.html, assets/js/checkout.js)
---------------------------------------------------------------
Reached from "Checkout Now" on the cart page and "Checkout" in the cart
drawer. Steps: Contact > Pickup or delivery (store, day and time / Calgary
address, postal code checked) > Age verification (date of birth, must be
18+) > Payment > Order note > Place order > Confirmation (order number,
details, print button). Order summary shows subtotal, pickup/delivery,
GST 5% and the Alberta bottle deposit (10c up to 1 L, 25c over 1 L).
Form details are kept while the visitor browses (this browser tab only).

Settings in STORE (assets/js/cc.js):
  - deliveryFee [PLACEHOLDER]: fee for delivery orders under $150, e.g. 9.99.
    While null, checkout says the fee is "Confirmed by phone".
  - email [PLACEHOLDER]: once set, "Place order" opens the customer's email
    app with the full order addressed to the store. Until then, the
    confirmation asks the customer to call the store with their order number.
  - gst / deposit: tax and container deposit rates.

IMPORTANT - no online payment yet:
  Customers pay at pickup or on delivery (card or cash) after the ID check;
  no card details are collected. Please confirm with the client that this
  works for them. To take real orders/payments online, replace
  submitOrder() in assets/js/checkout.js with a proper order system (e.g. a
  PHP script on Hostinger that emails the order, or a platform like Shopify).
  Never add card number fields to this page yourself - use a payment
  provider's secure checkout.
