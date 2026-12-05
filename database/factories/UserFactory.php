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
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'address' => fake()->streetAddress(),
            'city' => fake()->city(),
            // state() comes from the en_US Address provider, so Faker's Generator stubs don't declare it.
            'state' => fake()->format('state'),
            'zipcode' => fake()->postcode(),
        ];
    }
}
