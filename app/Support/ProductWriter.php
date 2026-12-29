<?php

namespace App\Support;

use App\Models\Category;
use App\Models\OptionGroup;
use App\Models\Product;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

/**
 * Enregistre un produit avec sa photo et ses options.
 */
final class ProductWriter
{
    /** @param array<string, mixed> $data Données validées par ProductRequest */
    public function save(Product $product, array $data, ?UploadedFile $photo): Product
    {
        $oldPhoto = $product->photo_path;
        $newPhoto = match (true) {
            $photo !== null => ProductPhoto::store($photo),
            (bool) ($data['removePhoto'] ?? false) => null,
            default => $oldPhoto,
        };

        DB::transaction(function () use ($product, $data, $newPhoto): void {
            $categoryId = (int) $data['categoryId'];

            // Nouveau produit, ou changement de catégorie : à la fin de la liste.
            if ($product->category_id !== $categoryId) {
                $product->position = (Category::findOrFail($categoryId)->products()->max('position') ?? -1) + 1;
            }

            $product->fill([
                'category_id' => $categoryId,
                'name_fr' => $data['nameFr'],
                'name_en' => $data['nameEn'] ?? null,
                'description_fr' => $data['descriptionFr'] ?? null,
                'description_en' => $data['descriptionEn'] ?? null,
                'price' => $data['price'],
                'sold_out' => $data['soldOut'],
                'photo_path' => $newPhoto,
            ])->save();

            $this->syncGroups($product, $data['optionGroups']);
        });

        if ($oldPhoto !== $newPhoto) {
            ProductPhoto::delete($oldPhoto);
        }

        return $product;
    }

    public function delete(Product $product): void
    {
        $product->delete();
        ProductPhoto::delete($product->photo_path);
    }

    /**
     * Les options gardées gardent leur identifiant : les paniers déjà remplis restent valables.
     *
     * @param  list<array<string, mixed>>  $groups
     */
    private function syncGroups(Product $product, array $groups): void
    {
        $product->optionGroups()->whereNotIn('id', array_filter(array_column($groups, 'id')))->delete();

        foreach ($groups as $position => $data) {
            /** @var OptionGroup $group */
            $group = $product->optionGroups()->updateOrCreate(['id' => $data['id'] ?? null], [
                'name_fr' => $data['nameFr'],
                'name_en' => $data['nameEn'] ?? null,
                'multiple' => $data['multiple'],
                'position' => $position,
            ]);

            $group->options()->whereNotIn('id', array_filter(array_column($data['options'], 'id')))->delete();

            foreach ($data['options'] as $optionPosition => $option) {
                $group->options()->updateOrCreate(['id' => $option['id'] ?? null], [
                    'name_fr' => $option['nameFr'],
                    'name_en' => $option['nameEn'] ?? null,
                    'extra_price' => $option['extraPrice'],
                    'position' => $optionPosition,
                ]);
            }
        }
    }
}
