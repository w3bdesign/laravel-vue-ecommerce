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
use Throwable;

class OrderController extends Controller
{
    public function store(StoreOrderRequest $request, PlaceOrder $placeOrder): JsonResponse|OrderResource
    {
        try {
            $order = $placeOrder->handle($request->validated());
        } catch (IncompletePayment|CardException|ApiErrorException $exception) {
            return $this->paymentFailed($exception);
        }

        return new OrderResource($order);
    }

    private function paymentFailed(Throwable $exception): JsonResponse
    {
        // CardException extends ApiErrorException, so it must be matched first.
        $message = match (true) {
            $exception instanceof IncompletePayment => 'Your payment requires additional confirmation and could not be completed.',
            $exception instanceof CardException => 'Your card was declined. Please try a different payment method.',
            default => null,
        };

        if ($message === null) {
            report($exception);
            $message = 'We could not process your payment. Please try again.';
        }

        return response()->json(['message' => $message], 402);
    }
}
