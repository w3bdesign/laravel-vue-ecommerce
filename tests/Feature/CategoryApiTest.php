<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_categories_are_listed_by_name_with_product_counts(): void
    {
        $gaming = Category::factory()->has(Product::factory()->count(2))->create(['name' => 'Gaming', 'slug' => 'gaming']);
        $business = Category::factory()->create(['name' => 'Business', 'slug' => 'business']);

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertExactJson([
                ['id' => $business->id, 'name' => 'Business', 'slug' => 'business', 'products_count' => 0],
                ['id' => $gaming->id, 'name' => 'Gaming', 'slug' => 'gaming', 'products_count' => 2],
            ]);
    }

    public function test_category_is_shown_by_slug_with_its_products(): void
    {
        $category = Category::factory()->create(['slug' => 'creator']);
        $product = Product::factory()->hasAttached($category)->create();
        Product::factory()->create();

        $this->getJson('/api/categories/creator')
            ->assertOk()
            ->assertJsonPath('id', $category->id)
            ->assertJsonPath('slug', 'creator')
            ->assertJsonPath('products_count', 1)
            ->assertJsonCount(1, 'products')
            ->assertJsonPath('products.0.id', $product->id)
            ->assertJsonPath('products.0.specs', $product->specs)
            ->assertJsonMissingPath('products.0.pivot');
    }

    public function test_unknown_category_returns_404(): void
    {
        $this->getJson('/api/categories/does-not-exist')->assertNotFound();
    }
}
