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

#### Accounts

| Sign in | Account and order history |
| --- | --- |
| <img src="DOCS/screenshots/accounts/desktop-login.png" alt="Sign in page: email, password with Show toggle, forgot password link, keep me signed in checkbox and a red Sign in button" /> | <img src="DOCS/screenshots/accounts/desktop-account.png" alt="Account page: details card with confirmed email, and an order list with dates, product lines (with the unit price when more than one was bought) and yellow total price fields" /> |

| Register | Reset link sent (mobile) | New password (mobile) |
| --- | --- | --- |
| <img src="DOCS/screenshots/accounts/desktop-register.png" alt="Create account page with name, email and password fields and a hint for past guest customers" /> | <img src="DOCS/screenshots/accounts/mobile-forgot-sent.png" alt="Mobile confirmation: check your inbox, with a neutral message that doesn't reveal whether the account exists" width="260" /> | <img src="DOCS/screenshots/accounts/mobile-reset.png" alt="Mobile reset page with the email prefilled from the link and a new password field" width="260" /> |

More: [all redesign screenshots](DOCS/screenshots/after) · [account screenshots](DOCS/screenshots/accounts) · [previous design](DOCS/screenshots/before)

## Features

-   Laravel 13 on PHP 8.6, using the streamlined application structure (`bootstrap/app.php`, no HTTP kernel)

-   Vue 3 with SFC and `<script setup>` syntax, built with Vite

-   Tailwind CSS 4

-   Pinia state management

-   State persist with pinia-plugin-persistedstate

-   Product search integrated with Laravel

-   Order form setup with FormKit and builtin validation

-   Customer accounts with Laravel's own auth stack: [Fortify](https://laravel.com/docs/13.x/fortify) (headless) for register, sign in, password reset and email verification, plus [Sanctum](https://laravel.com/docs/13.x/sanctum) SPA session cookies. An account page shows the order history.
    -   Guest checkout still works. A past guest customer claims their account with "Forgot password", which proves they own the inbox.
    -   Enumeration-safe: login errors are generic, and forgot-password answers the same for unknown emails. Login is throttled to 5/min per email + IP.
    -   Order history requires a confirmed email, because checkout attaches orders by email address.
    -   Forms follow current guidance: no password confirmation field (a show/hide toggle instead), correct `autocomplete` tokens for password managers, validation on blur, server errors on their fields with focus moved there, and no CAPTCHA (WCAG 2.2 accessible authentication).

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
-   `laravel/fortify` + `laravel/sanctum`: Headless authentication backend and SPA cookie authentication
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

-   Accounts work out of the box. `MAIL_MAILER=log` is the default, so verification and password-reset emails (with their links) are written to `storage/logs/laravel.log`. Set `MAIL_MAILER=smtp` (e.g. Mailpit) to get them in an inbox. If you browse on a host other than `APP_URL`, `127.0.0.1:8000` or `localhost`, add it to `SANCTUM_STATEFUL_DOMAINS`

-   Add your Stripe test keys (`STRIPE_KEY`, `STRIPE_SECRET`, `VITE_STRIPE_KEY`) to `.env` and pay with test card `4242 4242 4242 4242`

-   Run the tests with `php artisan test`, `npm run type-check` (vue-tsc), `npm test` (Vitest) and `php artisan dusk` (requires Chrome and a running server)

-   Run static analysis with `composer phpstan` (PHPStan + Larastan) and `composer phpmd`

### AI agent tooling (optional)

The repo is set up for Claude Code with:

-   [Impeccable](https://impeccable.style/) design skill: `npx impeccable install --project --providers=claude`, then `/impeccable init` and `/impeccable hooks on`
-   [agent-browser](https://github.com/vercel-labs/agent-browser) for in-browser verification: `npm i -g agent-browser && agent-browser install --with-deps`. The project skill is in `.agents/skills/agent-browser`
    -   On Ubuntu 23.10+ Chrome fails with "No usable sandbox" because AppArmor restricts unprivileged user namespaces. Keep the sandbox and allow it just for that Chrome with a profile in `/etc/apparmor.d/agent-browser-chrome`: `profile agent-browser-chrome /home/<you>/.agent-browser/browsers/chrome-<version>/chrome flags=(unconfined) { userns, }` (with `abi <abi/4.0>,` and `include <tunables/global>` above it), then `sudo apparmor_parser -r /etc/apparmor.d/agent-browser-chrome`. Avoid `--no-sandbox`
    -   Impeccable's live scan (`impeccable detect http://127.0.0.1:8000/#/login`) can reuse that Chrome via `IMPECCABLE_BROWSER=<path to that chrome>`
-   [Laravel agent skills](https://github.com/laravel/agent-skills): `/plugin marketplace add laravel/agent-skills`, then `/plugin install laravel@laravel`


## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/products?q=&category=` | List products (optional search and category filter) |
| GET | `/api/product/{slug}` | Single product with specs and categories |
| GET | `/api/categories` | Categories with product counts |
| GET | `/api/categories/{slug}` | Category with its products |
| POST | `/api/purchase` | Place an order: customer fields, `payment_method_id` and `cart: [{id, quantity}]`. Returns 201, 422 on validation errors or 402 on payment failure |
| GET | `/api/user` | The signed-in customer (`id`, `name`, `email`, `emailVerified`), or 401 |
| GET | `/api/account/orders?page=` | The customer's orders, newest first, 10 per page. Needs a confirmed email (403 otherwise) |

Auth endpoints (Fortify, JSON, session cookie; call `GET /sanctum/csrf-cookie` first):

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | `name`, `email`, `password`. Signs in and sends the verification email |
| POST | `/auth/login` / `/auth/logout` | `email`, `password`, optional `remember` |
| POST | `/auth/forgot-password` | `email`. Same 200 response whether or not the account exists |
| POST | `/auth/reset-password` | `token`, `email`, `password`. Also confirms the email |
| POST | `/auth/email/verification-notification` | Resend the verification email |
| GET | `/auth/email/verify/{id}/{hash}` | Signed link from the email; redirects to `/#/account?verified=1` |

## TODO

-   Social sign-in with Laravel Socialite (the login page is laid out to take a "Continue with…" group above the form)

-   Passkeys and two-factor authentication (both supported by Fortify)

-   Profile and password editing on the account page; prefill checkout for signed-in customers

-   Consider adding an admin dashboard

-   Look into performance optimization
