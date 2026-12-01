<?php

namespace App\Http\Controllers\Api;

use App\Actions\PlaceOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use Illuminate\Http\JsonResponse;
use Laravel\Cashier\Exceptions\IncompletePayment;
use Stripe\Exception\ApiErrorException;
use Stripe\Exception\CardException;

class OrderController extends Controller
{
    public function store(StoreOrderRequest $request, PlaceOrder $placeOrder): JsonResponse|OrderResource
    {
        try {
            $order = $placeOrder->handle($request->validated());
        } catch (IncompletePayment) {
            return $this->paymentFailed('Your payment requires additional confirmation and could not be completed.');
        } catch (CardException) {
            return $this->paymentFailed('Your card was declined. Please try a different payment method.');
        } catch (ApiErrorException $exception) {
            report($exception);

            return $this->paymentFailed('We could not process your payment. Please try again.');
        }

        return new OrderResource($order);
    }

    private function paymentFailed(string $message): JsonResponse
    {
        return response()->json(['message' => $message], 402);
    }
}
