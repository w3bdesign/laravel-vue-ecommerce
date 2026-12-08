<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_single_product_is_returned_by_slug(): void
    {
        $product = Product::factory()->create();

        $this->getJson("/api/product/{$product->slug}")
            ->assertOk()
            ->assertJsonPath('id', $product->id)
            ->assertJsonPath('slug', $product->slug);
    }

    public function test_unknown_product_returns_404(): void
    {
        $this->getJson('/api/product/does-not-exist')->assertNotFound();
    }

    public function test_products_can_be_searched(): void
    {
        $match = Product::factory()->create(['name' => 'Zebra Striped Mug']);
        Product::factory()->create(['name' => 'Plain Cup', 'description' => 'Nothing special']);

        $this->getJson('/api/products?q=Zebra')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $match->id);
    }

    public function test_purchase_validates_input(): void
    {
        $this->postJson('/api/purchase', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'firstName', 'lastName', 'email', 'address', 'city', 'state', 'zipcode',
                'payment_method_id', 'cart',
            ])
            ->assertJsonMissingValidationErrors(['amount']);
    }

    public function test_api_routes_are_rate_limited_per_minute(): void
    {
        for ($i = 0; $i < 60; $i++) {
            $this->getJson('/api/categories')->assertOk();
        }

        $this->getJson('/api/categories')->assertTooManyRequests();
    }

    public function test_health_endpoint_is_available(): void
    {
        $this->get('/up')->assertOk();
    }
}
