<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = Str::title(fake()->unique()->word().' '.fake()->word().' '.fake()->word());
        $slug = Str::slug($name);

        return [
            'name' => $name,
            'slug' => $slug,
            'description' => fake()->paragraph(),
            'price' => fake()->numberBetween(3000, 40000),
            'imageUrl' => "/images/products/{$slug}.jpg",
            'specs' => [
                'display' => fake()->randomElement(['13.3" 2560x1600', '14" 2880x1800', '16" 3200x2000']),
                'memory' => fake()->randomElement(['8 GB', '16 GB', '32 GB']),
                'storage' => fake()->randomElement(['256 GB SSD', '512 GB SSD', '1 TB SSD']),
            ],
        ];
    }
}
