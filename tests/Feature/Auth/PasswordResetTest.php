<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    private const FORGOT = '/auth/forgot-password';

    private const RESET = '/auth/reset-password';

    private const NEW_PASSPHRASE = 'a brand new passphrase';

    public function test_the_reset_link_points_at_the_spa(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'kari+shop@example.com']);

        $this->postJson(self::FORGOT, ['email' => $user->email])
            ->assertOk()
            ->assertJsonPath('message', __('passwords.sent'));

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
            $mail = $notification->toMail($user);

            return $mail instanceof MailMessage && $mail->actionUrl === url('/#/reset-password/'.$notification->token.'?email=kari%2Bshop%40example.com');
        });
    }

    public function test_an_unknown_email_gets_the_same_answer(): void
    {
        Notification::fake();

        $this->postJson(self::FORGOT, ['email' => 'nobody@example.com'])
            ->assertOk()
            ->assertJsonPath('message', __('passwords.sent'));

        Notification::assertNothingSent();
    }

    public function test_a_guest_customer_claims_their_account_by_resetting(): void
    {
        Notification::fake();
        $guest = User::factory()->unverified()->create();

        $this->postJson(self::FORGOT, ['email' => $guest->email]);

        Notification::assertSentTo($guest, ResetPassword::class, function (ResetPassword $notification) use ($guest) {
            $this->postJson(self::RESET, [
                'token' => $notification->token,
                'email' => $guest->email,
                'password' => self::NEW_PASSPHRASE,
            ])->assertOk();

            return true;
        });

        $guest->refresh();
        $this->assertTrue(Hash::check(self::NEW_PASSPHRASE, $guest->password));
        $this->assertTrue($guest->hasVerifiedEmail());
    }

    public function test_a_bad_token_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->postJson(self::RESET, [
            'token' => 'nope',
            'email' => $user->email,
            'password' => self::NEW_PASSPHRASE,
        ])->assertUnprocessable()->assertJsonPath('errors.email.0', __('passwords.token'));
    }
}
