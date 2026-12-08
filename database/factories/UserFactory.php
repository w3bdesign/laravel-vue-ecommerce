<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'address' => fake()->streetAddress(),
            'city' => fake()->city(),
            // state() comes from the en_US Address provider, so Faker's Generator stubs don't declare it.
            'state' => fake()->format('state'),
            'zipcode' => fake()->postcode(),
        ];
    }

    /**
     * Like a guest-checkout customer or a fresh sign-up: address not yet confirmed.
     */
    public function unverified(): static
    {
        return $this->state(fn () => ['email_verified_at' => null]);
    }
}
