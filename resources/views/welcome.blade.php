<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Hyllekant is a demo laptop store built with Laravel 13, Vue 3 and Stripe test payments.">
    <meta name="theme-color" content="#1d1f21">

    <title>Hyllekant · Laptop demo store</title>

    <link rel="icon" href="{{ asset('favicon.svg') }}" type="image/svg+xml">
    <link rel="icon" href="{{ asset('favicon.ico') }}" sizes="any">

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>

<body class="antialiased">
    <div id="app"></div>
    <noscript>
        <p style="padding:2rem;font-family:system-ui,sans-serif">Hyllekant needs JavaScript to show the shop.</p>
    </noscript>
</body>

</html>
