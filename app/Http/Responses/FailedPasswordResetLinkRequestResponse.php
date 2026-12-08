<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Password;
use Laravel\Fortify\Http\Responses\FailedPasswordResetLinkRequestResponse as FortifyResponse;

/**
 * An unknown email gets the same answer as a known one, so the
 * forgot-password form can't be used to discover who has an account.
 * Throttling and other failures still surface as validation errors.
 */
class FailedPasswordResetLinkRequestResponse extends FortifyResponse
{
    public function toResponse($request)
    {
        if ($this->status === Password::INVALID_USER) {
            return new JsonResponse(['message' => trans(Password::RESET_LINK_SENT)], 200);
        }

        return parent::toResponse($request);
    }
}
