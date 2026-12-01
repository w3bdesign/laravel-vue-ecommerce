<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(ProductSeeder::class);

        $this->seedDemoOrders();
    }

    private function seedDemoOrders(): void
    {
        $products = Product::all();

        foreach (range(1, 3) as $_) {
            Order::factory()
                ->withProducts($products->random(2))
                ->create();
        }
    }
}
