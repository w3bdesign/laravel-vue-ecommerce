<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Any client-supplied amount is intentionally not validated or used;
     * the total is always computed server-side from the cart.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'firstName' => ['required', 'string', 'max:100'],
            'lastName' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:255'],
            'state' => ['required', 'string', 'max:255'],
            'zipcode' => ['required', 'string', 'max:20'],
            'payment_method_id' => ['required', 'string'],
            'cart' => ['required', 'array', 'min:1', 'max:50'],
            'cart.*.id' => ['required', 'integer', 'exists:products,id'],
            'cart.*.quantity' => ['required', 'integer', 'min:1', 'max:10'],
        ];
    }

    /**
     * The validated order fields, typed for PlaceOrder::handle().
     *
     * @return array{firstName: string, lastName: string, email: string, address: string, city: string, state: string, zipcode: string, payment_method_id: string, cart: array<int, array{id: int, quantity: int}>}
     */
    public function orderData(): array
    {
        return [
            'firstName' => $this->string('firstName')->toString(),
            'lastName' => $this->string('lastName')->toString(),
            'email' => $this->string('email')->toString(),
            'address' => $this->string('address')->toString(),
            'city' => $this->string('city')->toString(),
            'state' => $this->string('state')->toString(),
            'zipcode' => $this->string('zipcode')->toString(),
            'payment_method_id' => $this->string('payment_method_id')->toString(),
            'cart' => array_map(fn (int|string $line) => [
                'id' => $this->integer("cart.{$line}.id"),
                'quantity' => $this->integer("cart.{$line}.quantity"),
            ], array_keys($this->array('cart'))),
        ];
    }
}
