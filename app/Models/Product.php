<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

#[Fillable(['category_id', 'name_fr', 'name_en', 'description_fr', 'description_en', 'price', 'photo_path', 'sold_out', 'position'])]
class Product extends Model
{
    use HasFactory, HasTranslations;

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return HasMany<OptionGroup, $this> */
    public function optionGroups(): HasMany
    {
        return $this->hasMany(OptionGroup::class)->orderBy('position')->orderBy('id');
    }

    public function photoUrl(): ?string
    {
        return $this->photo_path ? Storage::disk('public')->url($this->photo_path) : null;
    }

    /** Prix le plus bas possible, choix obligatoires compris. */
    public function startingPrice(): int
    {
        return $this->price + (int) $this->requiredGroups()->sum(
            fn (OptionGroup $group) => $group->options->min('extra_price'),
        );
    }

    /** Vrai si un choix obligatoire change le prix : on affiche alors « dès ». */
    public function hasVariablePrice(): bool
    {
        return $this->requiredGroups()->contains(
            fn (OptionGroup $group) => $group->options->min('extra_price') !== $group->options->max('extra_price'),
        );
    }

    /** @return Collection<int, OptionGroup> */
    private function requiredGroups(): Collection
    {
        return $this->optionGroups->filter(
            fn (OptionGroup $group) => ! $group->multiple && $group->options->isNotEmpty(),
        );
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'sold_out' => 'boolean',
            'position' => 'integer',
        ];
    }
}
