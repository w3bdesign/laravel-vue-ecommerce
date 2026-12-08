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

    public function test_the_reset_link_points_at_the_spa(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'kari+shop@example.com']);

        $this->postJson('/auth/forgot-password', ['email' => $user->email])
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

        $this->postJson('/auth/forgot-password', ['email' => 'nobody@example.com'])
            ->assertOk()
            ->assertJsonPath('message', __('passwords.sent'));

        Notification::assertNothingSent();
    }

    public function test_a_guest_customer_claims_their_account_by_resetting(): void
    {
        Notification::fake();
        $guest = User::factory()->unverified()->create();

        $this->postJson('/auth/forgot-password', ['email' => $guest->email]);

        Notification::assertSentTo($guest, ResetPassword::class, function (ResetPassword $notification) use ($guest) {
            $this->postJson('/auth/reset-password', [
                'token' => $notification->token,
                'email' => $guest->email,
                'password' => 'a brand new passphrase',
            ])->assertOk();

            return true;
        });

        $guest->refresh();
        $this->assertTrue(Hash::check('a brand new passphrase', $guest->password));
        $this->assertTrue($guest->hasVerifiedEmail());
    }

    public function test_a_bad_token_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->postJson('/auth/reset-password', [
            'token' => 'nope',
            'email' => $user->email,
            'password' => 'a brand new passphrase',
        ])->assertUnprocessable()->assertJsonPath('errors.email.0', __('passwords.token'));
    }
}
