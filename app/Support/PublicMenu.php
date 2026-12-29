<?php

namespace App\Support;

use App\Models\Category;
use App\Models\Option;
use App\Models\OptionGroup;
use App\Models\Product;

/**
 * Le menu tel que le client le reçoit, dans une seule langue pour rester léger.
 */
final class PublicMenu
{
    public function __construct(private string $locale) {}

    /**
     * @return list<array{id: int, name: string, products: list<array<string, mixed>>}>
     */
    public function categories(): array
    {
        return Category::query()
            ->whereHas('products')
            ->with('products.optionGroups.options')
            ->orderBy('position')
            ->orderBy('id')
            ->get()
            ->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->translated('name', $this->locale),
                'products' => $category->products->map($this->product(...))->all(),
            ])
            ->all();
    }

    /**
     * @return array{id: int, name: string, description: ?string, price: int, startingPrice: int, priceVaries: bool, photo: ?string, soldOut: bool, optionGroups: list<array<string, mixed>>}
     */
    private function product(Product $product): array
    {
        return [
            'id' => $product->id,
            'name' => $product->translated('name', $this->locale),
            'description' => $product->translated('description', $this->locale),
            'price' => $product->price,
            'startingPrice' => $product->startingPrice(),
            'priceVaries' => $product->hasVariablePrice(),
            'photo' => $product->photoUrl(),
            'soldOut' => $product->sold_out,
            'optionGroups' => $product->optionGroups->map(fn (OptionGroup $group) => [
                'id' => $group->id,
                'name' => $group->translated('name', $this->locale),
                'multiple' => $group->multiple,
                'options' => $group->options->map(fn (Option $option) => [
                    'id' => $option->id,
                    'name' => $option->translated('name', $this->locale),
                    'extraPrice' => $option->extra_price,
                ])->all(),
            ])->all(),
        ];
    }
}
