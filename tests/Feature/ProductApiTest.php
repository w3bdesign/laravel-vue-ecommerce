<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_products_are_listed_as_a_plain_array(): void
    {
        $category = Category::factory()->create();
        $product = Product::factory()->hasAttached($category)->create([
            'specs' => ['memory' => '16 GB'],
        ]);

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertExactJson([[
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'description' => $product->description,
                'imageUrl' => $product->imageUrl,
                'price' => $product->price,
                'specs' => ['memory' => '16 GB'],
                'categories' => [[
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                ]],
            ]]);
    }

    public function test_single_product_is_returned_by_slug(): void
    {
        $product = Product::factory()->create();

        $this->getJson("/api/product/{$product->slug}")
            ->assertOk()
            ->assertJsonPath('id', $product->id)
            ->assertJsonPath('slug', $product->slug)
            ->assertJsonPath('price', $product->price)
            ->assertJsonPath('specs', $product->specs)
            ->assertJsonMissingPath('created_at')
            ->assertJsonMissingPath('data');
    }

    public function test_unknown_product_returns_404(): void
    {
        $this->getJson('/api/product/does-not-exist')->assertNotFound();
    }

    public function test_products_can_be_searched_by_name_or_description(): void
    {
        $byName = Product::factory()->create(['name' => 'Zebra Notebook']);
        $byDescription = Product::factory()->create(['description' => 'Comes with a zebra sleeve.']);
        Product::factory()->create(['name' => 'Plain Laptop', 'description' => 'Nothing special']);

        $this->getJson('/api/products?q=zebra')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.id', $byName->id)
            ->assertJsonPath('1.id', $byDescription->id);
    }

    public function test_search_treats_like_wildcards_literally(): void
    {
        $match = Product::factory()->create(['name' => 'Battery 100% Edition', 'description' => 'Full charge']);
        Product::factory()->create(['name' => 'Battery 1000 Edition', 'description' => 'Long life']);
        Product::factory()->create(['name' => 'Snake_Case Laptop', 'description' => 'Underscore']);
        Product::factory()->create(['name' => 'SnakeXCase Laptop', 'description' => 'No underscore']);

        $this->getJson('/api/products?q='.urlencode('100%'))
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $match->id);

        $this->getJson('/api/products?q=e_C')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.name', 'Snake_Case Laptop');

        $this->getJson('/api/products?q=%25')
            ->assertOk()
            ->assertJsonCount(1);
    }

    public function test_search_does_not_bypass_the_category_filter(): void
    {
        $gaming = Category::factory()->create(['slug' => 'gaming']);
        $business = Category::factory()->create(['slug' => 'business']);
        $match = Product::factory()->hasAttached($gaming)->create(['name' => 'Vanta Pro', 'description' => 'Fast']);
        Product::factory()->hasAttached($business)->create(['name' => 'Ledger', 'description' => 'Vanta-like']);

        $this->getJson('/api/products?category=gaming&q=vanta')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $match->id);
    }

    public function test_products_can_be_filtered_by_category_slug(): void
    {
        $gaming = Category::factory()->create(['slug' => 'gaming']);
        $match = Product::factory()->hasAttached($gaming)->create();
        Product::factory()->create();

        $this->getJson('/api/products?category=gaming')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $match->id);
    }
}
