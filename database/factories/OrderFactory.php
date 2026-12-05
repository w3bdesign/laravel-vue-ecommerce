<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'transaction_id' => 'pi_'.Str::random(24),
            'total' => 0,
        ];
    }

    /**
     * Attach the given products at their current price and set the total to match.
     *
     * @param  iterable<array-key, Product>  $products
     */
    public function withProducts(iterable $products, int $quantity = 1): static
    {
        return $this->afterCreating(function (Order $order) use ($products, $quantity) {
            $products = collect($products);

            $order->products()->attach($products->mapWithKeys(fn (Product $product) => [
                $product->id => ['quantity' => $quantity, 'unit_price' => $product->price],
            ])->all());

            $order->update(['total' => $products->sum(fn (Product $product) => $product->price) * $quantity * 100]);
        });
    }
}
