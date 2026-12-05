<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;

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

        Collection::times(3, fn () => Order::factory()
            ->withProducts($products->random(2))
            ->create());
    }
}
