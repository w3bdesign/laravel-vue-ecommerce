<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * The exact link the verification email carries, built by the framework's
     * own notification rather than re-implemented here.
     */
    private function verificationUrl(User $user): string
    {
        $mail = (new VerifyEmail)->toMail($user);
        $this->assertInstanceOf(MailMessage::class, $mail);
        $this->assertIsString($mail->actionUrl);

        return $mail->actionUrl;
    }

    public function test_the_emailed_link_verifies_and_returns_to_the_account_page(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->get($this->verificationUrl($user))
            ->assertRedirect('/#/account?verified=1');

        $this->assertTrue($user->fresh()?->hasVerifiedEmail());
    }

    public function test_a_signed_out_visitor_is_sent_to_sign_in_first(): void
    {
        $user = User::factory()->unverified()->create();
        $url = $this->verificationUrl($user);
        $path = (string) parse_url($url, PHP_URL_PATH).'?'.parse_url($url, PHP_URL_QUERY);

        $this->get($url)->assertRedirect('/#/login?'.http_build_query(['redirect' => $path]));
    }

    public function test_the_link_can_be_resent(): void
    {
        Notification::fake();
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->postJson('/auth/email/verification-notification')->assertAccepted();

        Notification::assertSentTo($user, VerifyEmail::class);
    }
}
