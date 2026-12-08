<?php

namespace Tests\Feature\Auth;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccountOrdersTest extends TestCase
{
    use RefreshDatabase;

    private const ORDERS = '/api/account/orders';

    public function test_a_verified_customer_sees_only_their_own_orders_newest_first(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $older = $user->orders()->create(['transaction_id' => 'pi_old', 'total' => 1000_00]);
        $older->forceFill(['created_at' => now()->subWeek()])->save();
        $newer = $user->orders()->create(['transaction_id' => 'pi_new', 'total' => 2000_00]);
        $newer->products()->attach($product, ['quantity' => 2, 'unit_price' => 1000]);

        User::factory()->create()->orders()->create(['transaction_id' => 'pi_other', 'total' => 5]);

        $this->actingAs($user)->getJson(self::ORDERS)
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $newer->id)
            ->assertJsonPath('data.0.products.0.quantity', 2)
            ->assertJsonPath('data.1.id', $older->id)
            ->assertJsonPath('meta.total', 2);
    }

    public function test_orders_need_a_verified_email(): void
    {
        $this->getJson(self::ORDERS)->assertUnauthorized();

        $user = User::factory()->unverified()->create();
        Order::factory()->for($user)->create();

        $this->actingAs($user)->getJson(self::ORDERS)->assertForbidden();
    }
}
