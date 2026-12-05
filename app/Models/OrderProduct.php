<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * A product line on an order, priced at the time of purchase.
 *
 * @property int $quantity
 * @property int $unit_price Whole currency units.
 */
class OrderProduct extends Pivot
{
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'integer',
        ];
    }
}
