[![CircleCI](https://dl.circleci.com/status-badge/img/gh/w3bdesign/laravel-vue-ecommerce/tree/main.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/w3bdesign/laravel-vue-ecommerce/tree/main)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=w3bdesign_laravel-vue&metric=alert_status)](https://sonarcloud.io/dashboard?id=w3bdesign_laravel-vue)
[![codecov](https://codecov.io/gh/w3bdesign/laravel-vue-ecommerce/graph/badge.svg)](https://codecov.io/gh/w3bdesign/laravel-vue-ecommerce)
[![PHPStan + Larastan](https://github.com/w3bdesign/laravel-vue-ecommerce/actions/workflows/phpstan.yml/badge.svg)](https://github.com/w3bdesign/laravel-vue-ecommerce/actions/workflows/phpstan.yml)
[![PHPMD](https://github.com/w3bdesign/laravel-vue-ecommerce/actions/workflows/phpmd.yml/badge.svg)](https://github.com/w3bdesign/laravel-vue-ecommerce/actions/workflows/phpmd.yml)

# Laravel eCommerce

Ecommerce site with Laravel 13, Vue 3 and Stripe.

Live storefront: **Hyllekant**, a fictional Norwegian laptop shop (demo catalog, Stripe test payments only).

### Screenshots

<img src="DOCS/screenshots/after/desktop-home.png" alt="Hyllekant home page: featured laptop image carousel with yellow price field and slide controls" />

| Product page | Checkout (mobile) |
| --- | --- |
| <img src="DOCS/screenshots/after/desktop-product.png" alt="Product page: photo, spec summary, yellow price field, demo store panel, Add To Cart and data sheet" /> | <img src="DOCS/screenshots/after/mobile-checkout.png" alt="Mobile checkout with Stripe card field" width="300" /> |

More: [all redesign screenshots](DOCS/screenshots/after) · [previous design](DOCS/screenshots/before)

## Features

-   Laravel 13 on PHP 8.6

-   Vue 3 with SFC and `<script setup>` syntax, built with Vite

-   Tailwind CSS 4

-   Pinia state management

-   State persist with pinia-plugin-persistedstate

-   Product search integrated with Laravel

-   Order form setup with FormKit and builtin validation

-   Stripe for payments

-   Easily change currency by setting two environment variables: `CASHIER_CURRENCY` and `CASHIER_CURRENCY_LOCALE`

-   Code linting with Laravel Pint

-   Static analysis with PHPStan and [Larastan](https://github.com/larastan/larastan) at level max (app, config, database, routes and tests), plus PHPMD, both run in GitHub Actions

-   "Hyllekant" shelf-tag design system built on Tailwind CSS 4 `@theme` tokens, self-hosted Archivo variable font and Lucide icons

-   Server-side pricing: the cart sends only product IDs and quantities; Laravel computes the total from the database before charging

-   JSON API with Form Requests, API Resources, a `PlaceOrder` action and rate-limited checkout

-   Category browsing, sorting and keyboard-accessible search combobox

-   Accessible home page image carousel (scroll snap, prev/next and dot controls, arrow keys, no autoplay, reduced-motion aware)

-   Product page with breadcrumb, uncropped photo stage, spec summary, demo store facts and a product data sheet

-   Accessible responsive mobile menu (focus trap, Escape to close), skip link, visible focus and reduced-motion support (WCAG 2.2 AA target)

-   SonarCloud code quality scanner integration on all pull requests

-   Laravel Dusk, PHPUnit and Vitest tests with CircleCI integration

## Main dependencies:

-   `vue`: Vue.js 3, a progressive JavaScript framework (written in strict TypeScript here, checked with `vue-tsc`)
-   `vue-router`: Official router for Vue.js 3
-   `pinia`: Intuitive, type safe, light and flexible Store for Vue using the Composition API
-   `pinia-plugin-persistedstate`: Persist and rehydrate Pinia stores
-   `@lucide/vue`: Icon set
-   `@fontsource-variable/archivo`: Self-hosted variable font
-   `@stripe/stripe-js`: Stripe.js and Elements for collecting payment information
-   `@formkit/vue`: Form handling and validation for Vue 3
-   `@formkit/addons`: Addons for FormKit, including support for Stripe Elements
-   `swrv`: Stale-While-Revalidate data fetching for Vue

## Setup

-   Fork or clone the project

-   Ensure you have PHP 8.3 or newer installed and setup properly (PHP 8.6 recommended; alternatively use Docker, see <https://laravel.com/docs/13.x/sail>)

-   SQLite works out of the box (`touch database/database.sqlite`). MySQL or PostgreSQL can be used by changing the `DB_*` values in `.env`

-   Ensure you have Node 22.22+ / 24.15+ / 26+ installed

-   Rename `.env.example` to `.env` and modify the values. Frontend variables are prefixed with `VITE_` (e.g. `VITE_STRIPE_KEY`) and are read at build time

-   Run `composer install` to install the PHP dependencies with Composer. Check out <https://getcomposer.org/> if necessary

-   Run `npm install` to install the Node dependencies needed by the project. Check out <https://nodejs.org/en/> if necessary

-   Run `php artisan key:generate` and then `php artisan migrate --seed` to set up the database with the demo catalog (12 fictional laptops in 5 categories, local product photos)

-   Run `npm run dev` to start the Vite dev server (or `npm run build` for a production build)

-   Run `php artisan serve` to serve the PHP files

-   Open up `http://localhost:8000` in your browser

-   Add your Stripe test keys (`STRIPE_KEY`, `STRIPE_SECRET`, `VITE_STRIPE_KEY`) to `.env` and pay with test card `4242 4242 4242 4242`

-   Run the tests with `php artisan test`, `npm run type-check` (vue-tsc), `npm test` (Vitest) and `php artisan dusk` (requires Chrome and a running server)

-   Run static analysis with `composer phpstan` (PHPStan + Larastan) and `composer phpmd`



## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/products?q=&category=` | List products (optional search and category filter) |
| GET | `/api/product/{slug}` | Single product with specs and categories |
| GET | `/api/categories` | Categories with product counts |
| GET | `/api/categories/{slug}` | Category with its products |
| POST | `/api/purchase` | Place an order: customer fields, `payment_method_id` and `cart: [{id, quantity}]`. Returns 201, 422 on validation errors or 402 on payment failure |

Product photo credits are in [DOCS/image-credits.md](DOCS/image-credits.md).

## TODO

-   Consider adding an admin dashboard

-   Look into performance optimization
