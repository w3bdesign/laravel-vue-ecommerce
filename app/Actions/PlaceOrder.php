<?php

namespace App\Actions;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Cashier\Payment;
use Throwable;

class PlaceOrder
{
    /**
     * Stripe's minimum charge for NOK, in øre.
     */
    public const MINIMUM_AMOUNT = 300;

    public const MAX_QUANTITY_PER_PRODUCT = 10;

    /**
     * Price the cart server-side, charge the customer, then persist the order.
     *
     * @param  array{firstName: string, lastName: string, email: string, address: string, city: string, state: string, zipcode: string, payment_method_id: string, cart: array<int, array{id: int, quantity: int}>}  $data
     *
     * @throws ValidationException
     * @throws Throwable
     */
    public function handle(array $data): Order
    {
        $quantities = $this->mergeCartLines($data['cart']);
        $products = $this->loadProducts(array_keys($quantities));
        $amount = $products->sum(fn (Product $product) => $product->price * $quantities[$product->id]) * 100;

        if ($amount < self::MINIMUM_AMOUNT) {
            throw ValidationException::withMessages([
                'cart' => 'The order total must be at least '.(self::MINIMUM_AMOUNT / 100).' NOK.',
            ]);
        }

        $user = $this->resolveCustomer($data);
        $payment = $this->charge($user, $amount, $data['payment_method_id']);

        try {
            return DB::transaction(function () use ($user, $payment, $amount, $products, $quantities) {
                $order = $user->orders()->create([
                    'transaction_id' => $payment->asStripePaymentIntent()->id,
                    'total' => $amount,
                ]);

                $order->products()->attach(
                    $products->mapWithKeys(fn (Product $product) => [
                        $product->id => [
                            'quantity' => $quantities[$product->id],
                            'unit_price' => $product->price,
                        ],
                    ])->all()
                );

                return $order->load('products');
            });
        } catch (Throwable $exception) {
            $this->refundAfterFailedPersistence($user, $payment);

            throw $exception;
        }
    }

    public function charge(User $user, int $amountInMinorUnits, string $paymentMethodId): Payment
    {
        $user->createOrGetStripeCustomer();

        return $user->charge($amountInMinorUnits, $paymentMethodId);
    }

    /**
     * @param  array<int, array{id: int, quantity: int}>  $cart
     * @return array<int, int> Quantity keyed by product id.
     *
     * @throws ValidationException
     */
    private function mergeCartLines(array $cart): array
    {
        $quantities = [];

        foreach ($cart as $line) {
            $id = (int) $line['id'];
            $quantities[$id] = ($quantities[$id] ?? 0) + (int) $line['quantity'];
        }

        foreach ($quantities as $quantity) {
            if ($quantity > self::MAX_QUANTITY_PER_PRODUCT) {
                throw ValidationException::withMessages([
                    'cart' => 'You can order at most '.self::MAX_QUANTITY_PER_PRODUCT.' of each product.',
                ]);
            }
        }

        return $quantities;
    }

    /**
     * @param  array<int, int>  $ids
     * @return Collection<int, Product>
     *
     * @throws ValidationException
     */
    private function loadProducts(array $ids): Collection
    {
        $products = Product::whereKey($ids)->get();

        if ($products->count() !== count($ids)) {
            throw ValidationException::withMessages([
                'cart' => 'One or more products in your cart are no longer available.',
            ]);
        }

        return $products;
    }

    /**
     * @param  array{firstName: string, lastName: string, email: string, address: string, city: string, state: string, zipcode: string}  $data
     */
    private function resolveCustomer(array $data): User
    {
        $address = [
            'address' => $data['address'],
            'city' => $data['city'],
            'state' => $data['state'],
            'zipcode' => $data['zipcode'],
        ];

        $user = User::firstOrCreate(['email' => $data['email']], [
            'name' => trim($data['firstName'].' '.$data['lastName']),
            'password' => Str::password(),
            ...$address,
        ]);

        if (! $user->wasRecentlyCreated) {
            $user->update($address);
        }

        return $user;
    }

    private function refundAfterFailedPersistence(User $user, Payment $payment): void
    {
        try {
            $user->refund($payment->asStripePaymentIntent()->id);
        } catch (Throwable $refundException) {
            report($refundException);
        }
    }
}
