# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Hyllekant": a portfolio storefront for a fictional Norwegian laptop shop. It's built with Laravel 13 (PHP ≥ 8.3, 8.6 in CI), Vue 3.5 (`<script setup lang="ts">`, TypeScript strict), Vite 8, Tailwind CSS 4, Pinia and Stripe through Laravel Cashier. Product intent and constraints are in `PRODUCT.md`. The visual system is in `DESIGN.md`.

## Commands

```bash
# Setup
composer install && npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite && php artisan migrate --seed   # 12 demo laptops, 5 categories

# Dev (run both)
npm run dev            # Vite
php artisan serve      # http://localhost:8000

# Tests
php artisan test                                  # PHPUnit Unit + Feature suites (in-memory SQLite)
php artisan test --filter=CheckoutTest            # single class
php artisan test --filter=test_order_is_placed    # single method
npm test                                          # Vitest, tests/Vue/**/*.spec.ts
npx vitest run tests/Vue/Store/cart.spec.ts       # single spec
php artisan dusk       # browser tests; needs Chrome, `npm run build` and a running `php artisan serve`

# Lint / format
vendor/bin/pint        # PHP (Laravel preset)
composer phpstan       # PHPStan + Larastan at level max (phpstan.neon)
composer phpmd         # PHPMD with phpmd.xml
npm run type-check     # vue-tsc --build (strict; checks .ts, SFC scripts and templates)
npm run format         # Prettier for resources/ and tests/Vue
npm run build          # production build (CI also runs this)
```

CI (`.circleci/config.yml`) runs `php artisan test` and `php artisan dusk` against a seeded SQLite database, plus `npm run type-check`, `npm test` and `npm run build`. GitHub Actions (`.github/workflows/static-analysis.yml`) runs `composer phpstan` and `composer phpmd`.

## Architecture

**Application structure.** Laravel 11+ streamlined layout: middleware, routing and exceptions are configured in `bootstrap/app.php`, providers are listed in `bootstrap/providers.php`, and rate limiters live in `AppServiceProvider`. There is no `app/Http/Kernel.php` or `RouteServiceProvider`.

**Single-page app shell.** `routes/web.php` only serves the `welcome` Blade view. Everything else is the Vue SPA mounted from `resources/js/app.ts`, which uses **hash routing** (`createWebHashHistory`, routes in `resources/js/router/routes.ts`). Pages live in `resources/js/pages/`. The product detail route renders `components/Products/SingleProduct.vue` directly.

**JSON API** (`routes/api.php`, `app/Http/Controllers/Api/`). Read endpoints return API Resources (`app/Http/Resources/`). Note that `ProductResource` exposes camelCase `imageUrl` and `specs`. Search and category filtering are Eloquent `#[Scope]` methods on `Product` (`search`, `inCategory`).

**Checkout flow (the core business logic):**
1. The frontend creates a Stripe PaymentMethod with Stripe Elements (`components/Checkout/OrderCheckout.vue`). It POSTs `/api/purchase` with customer fields, `payment_method_id` and `cart: [{id, quantity}]` (from the store getter `orderLines`). **Prices are never sent from the client.**
2. `StoreOrderRequest` validates the request. `OrderController@store` calls `App\Actions\PlaceOrder::handle`.
3. `PlaceOrder` merges duplicate cart lines, enforces a maximum of 10 per product, loads products, and computes the total server-side. Product `price` is an integer in whole currency units, and the charge is `price * 100` (minor units) with a 300 øre minimum. It then finds or creates a `User` by email (checkout stays guest-style, so orders attach to whichever account owns that email), charges through Cashier, and persists the `Order` with `order_product` pivots (`quantity`, `unit_price`) in a transaction. If persistence fails after the charge, it refunds.
4. Responses: 201 with an `OrderResource`, 422 for validation errors (business-rule failures are thrown as `ValidationException`), or 402 with a user-safe message for Stripe/Cashier failures. The checkout route uses the `checkout` rate limiter (10/min per IP, in `AppServiceProvider`).

**Accounts (Fortify + Sanctum).** Fortify runs headless (`config/fortify.php`: `views => false`, prefix `/auth`) with registration, password reset and email verification. The SPA authenticates with Sanctum **session cookies** (`statefulApi()` in `bootstrap/app.php`), not tokens: every write first calls `GET /sanctum/csrf-cookie`, and axios echoes the XSRF cookie.
- Guest checkouts already create a `users` row with a random password. A returning guest therefore can't register again (`auth.email_taken`); they claim the account with **password reset**, which also marks the email verified (`ResetUserPassword`).
- `GET /api/user` returns `UserResource`. `GET /api/account/orders` requires `verified`, because checkout attaches orders by email. Don't relax that.
- Reset links point at the SPA (`ResetPassword::createUrlUsing` in `FortifyServiceProvider`). Forgot-password answers the same for unknown emails (`App\Http\Responses\FailedPasswordResetLinkRequestResponse`), and login errors are generic. Keep both enumeration-safe.
- `redirectGuestsTo` / `redirectUsersTo` in `bootstrap/app.php` send server redirects to `/#/login?redirect=…` and `/#/account`.
- Locally `MAIL_MAILER=log`, so verification and reset emails land in `storage/logs/laravel.log`.

Tests never hit Stripe. `tests/Feature/CheckoutTest.php` partial-mocks `PlaceOrder::charge`, which is public for that reason. Follow the same pattern for new payment tests.

**Frontend data and state:**
- Stripe.js is created once per page through `utils/stripe.ts` `getStripe()`; don't call `loadStripe` directly. Server data goes through the SWRV composables in `resources/js/composables/useApi.ts` (`useProducts`, `useProduct`, `useCategories`, `useAccountOrders`). `useAccountOrders` prefixes its cache key with the user id so one customer's cached orders can never be shown to the next. Pass getter functions for reactive params, or return `null` to skip a fetch. Don't fetch products through Pinia.
- `resources/js/store/useAuth.ts` holds the signed-in user. It is **not** persisted, since the session cookie is the truth; `ensureLoaded()` asks `/api/user` once per page load. `router/guards.ts` uses route `meta.auth` / `meta.guest`. Auth forms use `composables/useAuthForm.ts`, which maps server 422s onto FormKit fields and focuses the first one, and `components/Auth/*`.
- `resources/js/store/useCart.ts` is the cart Pinia store (cart, customer details, last order). It's persisted to localStorage via `pinia-plugin-persistedstate`. Cart lines are keyed by `slug`, and `MAX_QUANTITY` (10) mirrors the backend limit.
- Currency formatting (`utils/functions.ts` `formatPrice` / `formatPriceParts`) reads `VITE_CASHIER_CURRENCY` / `VITE_CASHIER_CURRENCY_LOCALE` (NOK / nb-NO, 0 decimals). `VITE_*` variables are baked in at build time, so rebuild after changing them.
- TypeScript is strict (`tsconfig.app.json`, plus `noUncheckedIndexedAccess`). Don't use `any`, `@ts-ignore` or `as unknown as`. API shapes live in `resources/js/types/api.ts` and must mirror `app/Http/Resources/*`, so update both together. Use type-based `defineProps<...>()` with reactive props destructure (defaults in the destructure, not `withDefaults`; watch props through a getter), `useTemplateRef`, `shallowRef` for primitive state, `computed` for derived lists (never sort or filter in a template), and PascalCase component tags (`<BaseButton>`, `<FormKit>`, `<RouterLink>`). In specs, mock SWRV with `swrvResponse()` from `tests/Vue/helpers.ts` and spy on a real Pinia store rather than hand-rolling store mocks.
- Forms use FormKit. The `@` alias maps to `resources/js` in both Vite and Vitest.

## Design system rules

Tokens are defined in `resources/css/app.css` (`@theme`). Follow `DESIGN.md` when changing the UI. Key rules:
- Yellow `bg-price` is only for prices, the cart count and the order total.
- Red `bg-signal` is only for the brand mark and the single primary action on a surface.
- Category colours come from `resources/js/data/categories.ts` (`lineColor`). They're used as strips and squares, never as text colour.
- Use `BaseButton` / `buttonClass(variant, size)` (`components/base/buttonClasses.ts`) instead of copying button styles.
- Keep the WCAG 2.2 AA floor: visible focus, one h1 per page, `prefers-reduced-motion` support.
- `PRODUCT.md` constraints: the catalog is synthetic and the store must stay labelled as a demo. Never invent reviews, stock or shipping UI, and every visible control must work. Accounts exist (sign in, register, reset, verify, order history); don't add account features the backend doesn't have, such as wishlists, saved addresses or social sign-in buttons, until they're real.

## Agent tooling

- **Impeccable** (`.claude/skills/impeccable`) is the design skill. Its hooks (in `.claude/settings.local.json`) scan UI edits. Use `/impeccable audit` or `/impeccable critique` on UI work.
- **Vue skills** (`.claude/skills/vue-*`, `create-adaptable-composable`, from `vuejs-ai/skills`) hold Vue 3, Pinia, Router and testing guidance. Load `vue-best-practices` for any `.vue` work.
- **agent-browser** drives Chrome for UI verification and screenshots. Run `agent-browser skills get core` before first use in a session.

`.impeccable/` and `DOCS/repository_context.txt` are tool-generated. The latter is regenerated by the Repomix GitHub workflow, so don't hand-edit either.
