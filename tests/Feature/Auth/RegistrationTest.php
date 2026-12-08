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

    public function test_a_visitor_can_register_and_is_signed_in(): void
    {
        Notification::fake();

        $this->postJson('/auth/register', [
            'name' => 'Kari Nordmann',
            'email' => 'kari@example.com',
            'password' => 'long enough passphrase',
        ])->assertCreated();

        $user = User::where('email', 'kari@example.com')->sole();
        $this->assertAuthenticatedAs($user);
        $this->assertFalse($user->hasVerifiedEmail());
        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_registration_needs_no_password_confirmation_but_a_minimum_length(): void
    {
        $this->postJson('/auth/register', [
            'name' => 'Kari',
            'email' => 'kari@example.com',
            'password' => 'short',
        ])->assertUnprocessable()->assertJsonValidationErrors('password');

        $this->assertGuest();
    }

    public function test_a_guest_checkout_email_is_pointed_at_password_reset(): void
    {
        User::factory()->unverified()->create(['email' => 'guest@example.com']);

        $this->postJson('/auth/register', [
            'name' => 'Guest',
            'email' => 'guest@example.com',
            'password' => 'long enough passphrase',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', __('auth.email_taken'));
    }
}
