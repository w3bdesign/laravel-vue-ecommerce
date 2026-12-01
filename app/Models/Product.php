<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'imageUrl',
        'price',
        'specs',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'specs' => 'array',
        ];
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class);
    }

    public function orders(): BelongsToMany
    {
        return $this->belongsToMany(Order::class)
            ->withPivot('quantity', 'unit_price');
    }

    /**
     * Match the term against name or description, treating LIKE wildcards literally.
     *
     * "!" is used as the escape character because a backslash would need
     * driver-specific quoting inside the ESCAPE clause.
     */
    #[Scope]
    protected function search(Builder $query, string $term): void
    {
        $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $term).'%';

        $query->where(function (Builder $query) use ($pattern) {
            $grammar = $query->getQuery()->getGrammar();

            $query->whereRaw($grammar->wrap('name')." like ? escape '!'", [$pattern])
                ->orWhereRaw($grammar->wrap('description')." like ? escape '!'", [$pattern]);
        });
    }

    #[Scope]
    protected function inCategory(Builder $query, string $slug): void
    {
        $query->whereHas('categories', fn (Builder $query) => $query->where('slug', $slug));
    }
}
