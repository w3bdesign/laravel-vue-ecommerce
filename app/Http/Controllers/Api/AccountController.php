<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AccountController extends Controller
{
    public function show(Request $request): UserResource
    {
        return new UserResource($this->user($request));
    }

    /**
     * Newest first. Guarded by `verified`: checkout attaches orders by email,
     * so only someone who has proved they own the inbox may read them.
     */
    public function orders(Request $request): AnonymousResourceCollection
    {
        return OrderResource::collection(
            $this->user($request)->orders()->with('products')->latest()->latest('id')->paginate(10)
        );
    }

    private function user(Request $request): User
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        return $user;
    }
}
