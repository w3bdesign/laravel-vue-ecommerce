<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    private const LOGIN = '/auth/login';

    public function test_a_customer_can_sign_in_and_out(): void
    {
        $user = User::factory()->create();

        $this->postJson(self::LOGIN, ['email' => $user->email, 'password' => 'password'])->assertOk();
        $this->assertAuthenticatedAs($user);

        $this->postJson('/auth/logout')->assertNoContent();
        $this->assertGuest('web');
    }

    public function test_a_wrong_password_gives_a_generic_error(): void
    {
        $user = User::factory()->create();

        $this->postJson(self::LOGIN, ['email' => $user->email, 'password' => 'wrong'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', __('auth.failed'));

        $this->postJson(self::LOGIN, ['email' => 'nobody@example.com', 'password' => 'wrong'])
            ->assertJsonPath('errors.email.0', __('auth.failed'));

        $this->assertGuest();
    }

    public function test_sign_in_is_throttled_per_email_and_ip(): void
    {
        $user = User::factory()->create();

        for ($i = 0; $i < 5; $i++) {
            $this->postJson(self::LOGIN, ['email' => $user->email, 'password' => 'wrong'])->assertUnprocessable();
        }

        $this->postJson(self::LOGIN, ['email' => $user->email, 'password' => 'password'])->assertTooManyRequests();
        $this->assertGuest();
    }

    public function test_the_current_user_endpoint(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();

        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->getJson('/api/user')
            ->assertOk()
            ->assertExactJson([
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'emailVerified' => false,
            ]);
    }
}
