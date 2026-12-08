# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: people evaluating the project, such as developers, recruiters and hiring managers. They open the live demo or clone the repo to judge the craft of a Laravel + Vue storefront. Secondary: the shopper the demo role-plays, someone in Norway comparing and buying a laptop, mostly on a phone, sometimes on a desktop.

## Product Purpose
An open-source portfolio storefront (w3bdesign/laravel-vue-ecommerce) that shows a complete, working e-commerce flow: browse, search, view a product, add to cart, check out with Stripe. A visitor should be able to finish a test purchase without friction and come away thinking the frontend and backend were built with care.

## Positioning
A real end-to-end shop rather than a static mock. It has a server-validated cart, server-computed totals, a real Stripe Elements checkout in test mode, and Dusk, PHPUnit and Vitest coverage, all on Laravel 13 / PHP 8.6 / Vue 3.5.

## Operating Context
- The demo catalog is laptops: about 12 fictional models from fictional product lines (Aurora Air, Kestrel Pro, Vanta, Ledger, Pebble, Tundra Rugged, Studio Slate) in the categories Ultrabooks, Creator, Gaming, Business and Everyday.
- Prices are in NOK (nb-NO formatting, no decimals). The currency is set by `CASHIER_CURRENCY`/`CASHIER_CURRENCY_LOCALE`.
- Checkout stays guest-style (no sign-in required): customer details (name, address, zip, city, state, email), then the Stripe card element. Stripe test card 4242 4242 4242 4242 is shown on the checkout page.
- Optional customer accounts: register, sign in, password reset and email verification, plus an account page with order history. A past guest customer claims their account by resetting the password for that email.
- Hash routing (`/#/products`, `/#/product/:slug`, `/#/checkout`, `/#/categories`, `/#/success`, `/#/login`, `/#/register`, `/#/forgot-password`, `/#/reset-password/:token`, `/#/account`).

## Capabilities and Constraints
- **Capabilities:** product list, category browsing, product search, product detail with a specs list, a persisted cart (localStorage), checkout, and an order confirmation page.
- **Not built:** wishlists, reviews, stock levels, shipping options, saved addresses, profile editing and social sign-in. Do not design UI for features that don't exist.
- **Stack:** Vue 3 SFCs, Tailwind CSS 4 (CSS-first `@theme`), FormKit for forms, Stripe Elements for card entry, Vite.
- **Checkout requirement:** the form must work with Stripe test keys.
- **Shop name:** "Hyllekant" (Norwegian for "shelf edge"), a fictional demo name.

## Brand Commitments
None. The previous Laravel-red logo was a placeholder and is not binding.

## Evidence on Hand
- Product photos: free-licensed laptop photography in `public/images/products/` (credits in `DOCS/image-credits.md`).
- **The catalog is synthetic:** product names, specs and prices are invented demo data and must be labeled as a demo store.
- **No real proof exists:** no real customers, reviews, ratings, sales figures, delivery promises, warranties or press. Never fabricate them.

## Product Principles
1. **It actually works.** Every visible control does something real; no dead links or decorative fake features.
2. **Honest demo.** Make it clear this is a demo with test payments, without making the shop feel like a toy.
3. **Comparison first.** Laptop buyers compare specs and price, so those stay easy to scan everywhere.
4. **Craft is the pitch.** Polish, accessibility and performance are what the portfolio is judged on.

## Accessibility & Inclusion
Target WCAG 2.2 AA: visible focus, full keyboard operation, labelled form fields and search, sufficient contrast, and respect for `prefers-reduced-motion`.
