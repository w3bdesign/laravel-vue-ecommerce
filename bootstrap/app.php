<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Session-cookie auth for the SPA's own /api requests (Sanctum).
        $middleware->statefulApi();
        $middleware->throttleApi();

        // The SPA is hash-routed, so server-side redirects target its routes.
        // A signed-out visitor following an emailed verification link is sent
        // to sign in first, then back to the link.
        $middleware->redirectGuestsTo(fn (Request $request) => '/#/login?'.http_build_query(['redirect' => $request->getRequestUri()]));
        $middleware->redirectUsersTo('/#/account');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
