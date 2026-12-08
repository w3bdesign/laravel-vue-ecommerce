<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    private const REGISTER = '/auth/register';

    private const EMAIL = 'kari@example.com';

    private const PASSPHRASE = 'long enough passphrase';

    public function test_a_visitor_can_register_and_is_signed_in(): void
    {
        Notification::fake();

        $this->postJson(self::REGISTER, [
            'name' => 'Kari Nordmann',
            'email' => self::EMAIL,
            'password' => self::PASSPHRASE,
        ])->assertCreated();

        $user = User::where('email', self::EMAIL)->sole();
        $this->assertAuthenticatedAs($user);
        $this->assertFalse($user->hasVerifiedEmail());
        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_registration_needs_no_password_confirmation_but_a_minimum_length(): void
    {
        $this->postJson(self::REGISTER, [
            'name' => 'Kari',
            'email' => self::EMAIL,
            'password' => 'short',
        ])->assertUnprocessable()->assertJsonValidationErrors('password');

        $this->assertGuest();
    }

    public function test_a_guest_checkout_email_is_pointed_at_password_reset(): void
    {
        User::factory()->unverified()->create(['email' => 'guest@example.com']);

        $this->postJson(self::REGISTER, [
            'name' => 'Guest',
            'email' => 'guest@example.com',
            'password' => self::PASSPHRASE,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', __('auth.email_taken'));
    }
}
