<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Http\Responses\FailedPasswordResetLinkRequestResponse;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\Auth\CanResetPassword;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Laravel\Fortify\Contracts\FailedPasswordResetLinkRequestResponse as FailedPasswordResetLinkRequestResponseContract;
use Laravel\Fortify\Fortify;

/**
 * Fortify runs headless (`views => false`): the Vue SPA renders every screen
 * and talks to the /auth/* endpoints with JSON over the session cookie.
 */
class FortifyServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(FailedPasswordResetLinkRequestResponseContract::class, FailedPasswordResetLinkRequestResponse::class);
    }

    public function boot(): void
    {
        Fortify::createUsersUsing(CreateNewUser::class);
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);

        // Fortify has no reset-password view route in headless mode, so the
        // emailed link has to point at the SPA's (hash-routed) reset screen.
        ResetPassword::createUrlUsing(fn (mixed $notifiable, string $token) => self::resetUrl($notifiable, $token));

        RateLimiter::for('login', function (Request $request) {
            $email = $request->input(Fortify::username());
            $throttleKey = Str::transliterate(Str::lower(is_string($email) ? $email : '').'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });

        // Applies to every Fortify route (register, forgot/reset password, …).
        RateLimiter::for('auth', fn (Request $request) => Limit::perMinute(20)->by($request->ip()));
    }

    private static function resetUrl(mixed $notifiable, string $token): string
    {
        if (! $notifiable instanceof CanResetPassword) {
            throw new InvalidArgumentException('Password reset links are only sent to users.');
        }

        return url('/#/reset-password/'.$token.'?'.http_build_query(['email' => $notifiable->getEmailForPasswordReset()]));
    }
}
