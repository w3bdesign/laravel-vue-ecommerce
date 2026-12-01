[![CircleCI](https://dl.circleci.com/status-badge/img/gh/w3bdesign/laravel-vue-ecommerce/tree/main.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/w3bdesign/laravel-vue-ecommerce/tree/main)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=w3bdesign_laravel-vue&metric=alert_status)](https://sonarcloud.io/dashboard?id=w3bdesign_laravel-vue)

# Laravel eCommerce

Ecommerce site with Laravel 13, Vue 3 and Stripe.

### Screenshot:

 <br /> 
 <img src="https://user-images.githubusercontent.com/45217974/108638044-9b523980-748d-11eb-9a24-0b58baffecc8.png" alt="Project screenshot" /> 
 <br />
 
 ### Stripe screenshot: 
 <br /> 
 <img src="https://user-images.githubusercontent.com/45217974/108796168-670f7380-7588-11eb-87d5-bc28276f0b35.png" alt="Stripe screenshot" />
 <br />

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

-   CSS animations

-   Responsive mobile menu

-   SonarCloud code quality scanner integration on all pull requests

-   Laravel Dusk, PHPUnit and Vitest tests with CircleCI integration

## Main dependencies:

-   `vue`: Vue.js 3, a progressive JavaScript framework
-   `vue-router`: Official router for Vue.js 3
-   `pinia`: Intuitive, type safe, light and flexible Store for Vue using the Composition API
-   `pinia-plugin-persistedstate`: Persist and rehydrate Pinia stores
-   `swiper`: Responsive image carousel with mobile touch support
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

-   Run `php artisan key:generate` and then `php artisan migrate` to setup the database (add `--seed` to create sample users and products)

-   You should create at least one sample product. Although you can use the builtin factory seeders, I prefer to do manual creation for testing purposes.

    To do so run these commands after running `php artisan tinker`:

    ```php
    $product = new App\Models\Product();
    $product->name = 'Example Product';
    $product->slug = 'example-product';
    $product->description = 'Example product description';
    $product->imageUrl = 'https://placehold.co/400x400';
    $product->price = 99;
    $product->save();
    ```

-   Run `npm run dev` to start the Vite dev server (or `npm run build` for a production build)

-   Run `php artisan serve` to serve the PHP files

-   Open up `http://localhost:8000` in your browser

-   Run the tests with `php artisan test`, `npm test` (Vitest) and `php artisan dusk` (requires Chrome and a running server)



## TODO

-   Do WCAG analysis and ensure there are no issues

-   Consider adding an admin dashboard

-   Look into performance optimization
