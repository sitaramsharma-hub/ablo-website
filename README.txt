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
