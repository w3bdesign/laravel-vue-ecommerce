<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserController extends Controller
{
    public function purchase(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'firstName' => ['nullable', 'string', 'max:255'],
            'lastName' => ['nullable', 'string', 'max:255'],
            'first_name' => ['nullable', 'string', 'max:255'],
            'last_name' => ['nullable', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:255'],
            'state' => ['required', 'string', 'max:255'],
            'zipcode' => ['required', 'string', 'max:20'],
            'amount' => ['required', 'integer', 'min:1'],
            'payment_method_id' => ['required', 'string'],
            'cart' => ['required', 'json'],
        ]);

        $firstName = $data['firstName'] ?? $data['first_name'] ?? '';
        $lastName = $data['lastName'] ?? $data['last_name'] ?? '';

        $user = User::firstOrCreate(
            [
                'email' => $data['email'],
            ],
            [
                'password' => Hash::make(Str::random(12)),
                'name' => trim($firstName.' '.$lastName),
                'address' => $data['address'],
                'city' => $data['city'],
                'state' => $data['state'],
                'zipcode' => $data['zipcode'],
            ]
        );

        try {
            $payment = $user->charge(
                (int) $data['amount'],
                (string) $data['payment_method_id']
            );

            $payment = $payment->asStripePaymentIntent();

            $order = $user->orders()
                ->create([
                    'transaction_id' => $payment->id,
                    'total' => $payment->amount,
                ]);

            foreach (json_decode($data['cart'], true) as $item) {
                $order->products()
                    ->attach($item['id'], ['quantity' => $item['quantity']]);
            }
            $order->load('products');

            return $order;
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}
