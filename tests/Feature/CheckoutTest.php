<?php

namespace Tests\Feature;

use App\Actions\PlaceOrder;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Cashier\Exceptions\IncompletePayment;
use Laravel\Cashier\Payment;
use Mockery\MockInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Stripe\Exception\ApiConnectionException;
use Stripe\Exception\CardException;
use Stripe\PaymentIntent;
use Tests\TestCase;
use Throwable;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    private const PURCHASE_URL = '/api/purchase';

    private const CUSTOMER_EMAIL = 'jane@example.com';

    private Product $laptop;

    private Product $chromebook;

    protected function setUp(): void
    {
        parent::setUp();

        $this->laptop = Product::factory()->create(['price' => 12990]);
        $this->chromebook = Product::factory()->create(['price' => 4990]);
    }

    public function test_order_is_placed_and_charged_the_server_computed_total(): void
    {
        $this->expectCharge(12990 * 2 * 100 + 4990 * 100);

        $response = $this->postJson(self::PURCHASE_URL, $this->payload([
            ['id' => $this->laptop->id, 'quantity' => 2],
            ['id' => $this->chromebook->id, 'quantity' => 1],
        ]));

        $order = Order::sole();

        $response->assertCreated()
            ->assertJsonPath('id', $order->id)
            ->assertJsonPath('transaction_id', 'pi_test')
            ->assertJsonPath('total', 3097000)
            ->assertJsonCount(2, 'products')
            ->assertJsonFragment(['id' => $this->laptop->id, 'quantity' => 2, 'unit_price' => 12990])
            ->assertJsonMissingPath('data');

        $this->assertSame(3097000, $order->total);
        $this->assertNotNull($order->user);
        $this->assertSame(self::CUSTOMER_EMAIL, $order->user->email);
        $this->assertSame('Jane Doe', $order->user->name);
        $this->assertDatabaseHas('order_product', [
            'order_id' => $order->id,
            'product_id' => $this->laptop->id,
            'quantity' => 2,
            'unit_price' => 12990,
        ]);
    }

    public function test_client_supplied_amount_and_prices_are_ignored(): void
    {
        $this->expectCharge(12990 * 100);

        $this->postJson(self::PURCHASE_URL, $this->payload([
            ['id' => $this->laptop->id, 'quantity' => 1, 'price' => 1],
        ]) + ['amount' => 100])
            ->assertCreated()
            ->assertJsonPath('total', 1299000)
            ->assertJsonPath('products.0.unit_price', 12990);
    }

    public function test_duplicate_cart_lines_are_merged(): void
    {
        $this->expectCharge(12990 * 5 * 100);

        $this->postJson(self::PURCHASE_URL, $this->payload([
            ['id' => $this->laptop->id, 'quantity' => 2],
            ['id' => $this->laptop->id, 'quantity' => 3],
        ]))
            ->assertCreated()
            ->assertJsonCount(1, 'products')
            ->assertJsonPath('products.0.quantity', 5);

        $this->assertDatabaseCount('order_product', 1);
    }

    public function test_existing_customer_is_reused_and_address_updated(): void
    {
        $user = User::factory()->create(['email' => self::CUSTOMER_EMAIL, 'city' => 'Bergen']);
        $this->expectCharge(12990 * 100);

        $this->postJson(self::PURCHASE_URL, $this->payload([
            ['id' => $this->laptop->id, 'quantity' => 1],
        ]))->assertCreated();

        $this->assertDatabaseCount('users', 1);
        $this->assertSame('Oslo', $user->refresh()->city);
        $this->assertTrue($user->is(Order::sole()->user));
    }

    /**
     * @param  array<int, array{id: int|'laptop', quantity: int}>  $cart  "laptop" is replaced with a real product id.
     */
    #[DataProvider('invalidCarts')]
    public function test_invalid_carts_are_rejected(array $cart, string $errorKey): void
    {
        $this->expectNoCharge();

        $cart = array_map(
            fn (array $line) => ['id' => $line['id'] === 'laptop' ? $this->laptop->id : $line['id']] + $line,
            $cart
        );

        $this->postJson(self::PURCHASE_URL, $this->payload($cart))
            ->assertUnprocessable()
            ->assertJsonValidationErrors($errorKey);

        $this->assertDatabaseCount('orders', 0);
    }

    /**
     * @return array<string, array{0: array<int, array{id: int|'laptop', quantity: int}>, 1: string}>
     */
    public static function invalidCarts(): array
    {
        return [
            'empty cart' => [[], 'cart'],
            'unknown product' => [[['id' => 999, 'quantity' => 1]], 'cart.0.id'],
            'zero quantity' => [[['id' => 'laptop', 'quantity' => 0]], 'cart.0.quantity'],
            'quantity above ten' => [[['id' => 'laptop', 'quantity' => 11]], 'cart.0.quantity'],
            'merged quantity above ten' => [[['id' => 'laptop', 'quantity' => 6], ['id' => 'laptop', 'quantity' => 5]], 'cart'],
        ];
    }

    public function test_required_fields_are_validated(): void
    {
        $this->expectNoCharge();

        $this->postJson(self::PURCHASE_URL, [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'firstName', 'lastName', 'email', 'address', 'city', 'state',
                'zipcode', 'payment_method_id', 'cart',
            ])
            ->assertJsonMissingValidationErrors('amount');
    }

    public function test_cart_sent_as_json_string_is_rejected(): void
    {
        $this->expectNoCharge();

        $this->postJson(self::PURCHASE_URL, [
            ...$this->payload([]),
            'cart' => json_encode([['id' => $this->laptop->id, 'quantity' => 1]]),
        ])->assertUnprocessable()->assertJsonValidationErrors('cart');
    }

    public function test_order_below_the_stripe_minimum_is_rejected(): void
    {
        $cheap = Product::factory()->create(['price' => 2]);
        $this->expectNoCharge();

        $this->postJson(self::PURCHASE_URL, $this->payload([
            ['id' => $cheap->id, 'quantity' => 1],
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('cart');

        $this->assertDatabaseCount('orders', 0);
    }

    /**
     * @param  callable(): Throwable  $makeException
     */
    #[DataProvider('paymentFailures')]
    public function test_payment_failures_return_402_without_leaking_details(callable $makeException): void
    {
        $exception = $makeException();

        $this->partialMock(PlaceOrder::class, function (MockInterface $mock) use ($exception) {
            $mock->shouldReceive('charge')->once()->andThrow($exception);
        });

        $response = $this->postJson(self::PURCHASE_URL, $this->payload([
            ['id' => $this->laptop->id, 'quantity' => 1],
        ]));

        $response->assertStatus(402)
            ->assertJsonStructure(['message'])
            ->assertDontSee('sk_secret_detail', false);
        $this->assertDatabaseCount('orders', 0);
    }

    /**
     * @return array<string, array{0: callable(): Throwable}>
     */
    public static function paymentFailures(): array
    {
        return [
            'card declined' => [fn () => CardException::factory('Card declined sk_secret_detail', 402)],
            'stripe api error' => [fn () => ApiConnectionException::factory('Network failure sk_secret_detail')],
            'incomplete payment' => [fn () => new IncompletePayment(
                self::fakePayment(1299000),
                'Requires action sk_secret_detail'
            )],
        ];
    }

    public function test_checkout_is_rate_limited(): void
    {
        $this->expectNoCharge();

        foreach (range(1, 10) as $_) {
            $this->postJson(self::PURCHASE_URL, [])->assertUnprocessable();
        }

        $this->postJson(self::PURCHASE_URL, [])->assertTooManyRequests();
    }

    private function expectCharge(int $expectedAmount): void
    {
        $this->partialMock(PlaceOrder::class, function (MockInterface $mock) use ($expectedAmount) {
            $mock->shouldReceive('charge')
                ->once()
                ->withArgs(fn (User $user, int $amount, string $paymentMethod) => $amount === $expectedAmount
                    && $paymentMethod === 'pm_card_visa')
                ->andReturn(self::fakePayment($expectedAmount));
        });
    }

    private function expectNoCharge(): void
    {
        $this->partialMock(PlaceOrder::class, function (MockInterface $mock) {
            $mock->shouldReceive('charge')->never();
        });
    }

    private static function fakePayment(int $amount): Payment
    {
        return new Payment(PaymentIntent::constructFrom([
            'id' => 'pi_test',
            'amount' => $amount,
            'currency' => 'nok',
            'status' => 'succeeded',
        ]));
    }

    /**
     * @param  array<int, array<string, int>>  $cart
     * @return array<string, mixed>
     */
    private function payload(array $cart): array
    {
        return [
            'firstName' => 'Jane',
            'lastName' => 'Doe',
            'email' => self::CUSTOMER_EMAIL,
            'address' => 'Karl Johans gate 1',
            'city' => 'Oslo',
            'state' => 'Oslo',
            'zipcode' => '0154',
            'payment_method_id' => 'pm_card_visa',
            'cart' => $cart,
        ];
    }
}
