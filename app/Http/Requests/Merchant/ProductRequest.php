<?php

namespace App\Http\Requests\Merchant;

use App\Support\RupeeInput;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** Un formulaire avec photo n'envoie pas les listes vides, et transforme tout en texte. */
    protected function prepareForValidation(): void
    {
        $groups = $this->input('optionGroups', []);

        $this->merge([
            'price' => RupeeInput::normalize($this->input('price')),
            'optionGroups' => ! is_array($groups) ? $groups : array_map(function (mixed $group) {
                if (is_array($group) && is_array($group['options'] ?? null)) {
                    $group['options'] = array_map(
                        fn (mixed $option) => is_array($option) ? [...$option, 'extraPrice' => RupeeInput::normalize($option['extraPrice'] ?? null) ?? 0] : $option,
                        $group['options'],
                    );
                }

                return $group;
            }, $groups),
        ]);
    }

    /**
     * @return array<string, list<ValidationRule|Closure|string>>
     */
    public function rules(): array
    {
        return [
            'categoryId' => ['required', 'integer', Rule::exists('categories', 'id')],
            'nameFr' => ['required', 'string', 'max:80'],
            'nameEn' => ['nullable', 'string', 'max:80'],
            'descriptionFr' => ['nullable', 'string', 'max:160'],
            'descriptionEn' => ['nullable', 'string', 'max:160'],
            'price' => ['required', 'integer', 'between:0,1000000'],
            'soldOut' => ['required', 'boolean'],
            'removePhoto' => ['sometimes', 'boolean'],
            'photo' => ['nullable', File::types(['jpg', 'jpeg', 'png', 'webp'])->max('8mb'), Rule::dimensions()->maxWidth(4096)->maxHeight(4096)],
            'optionGroups' => ['present', 'array', 'list', 'max:10'],
            'optionGroups.*.id' => ['nullable', 'integer', $this->belongsToProduct('option_groups')],
            'optionGroups.*.nameFr' => ['required', 'string', 'max:60'],
            'optionGroups.*.nameEn' => ['nullable', 'string', 'max:60'],
            'optionGroups.*.multiple' => ['required', 'boolean'],
            'optionGroups.*.options' => ['required', 'array', 'list', 'max:20'],
            'optionGroups.*.options.*.id' => ['nullable', 'integer', $this->belongsToProduct('options')],
            'optionGroups.*.options.*.nameFr' => ['required', 'string', 'max:60'],
            'optionGroups.*.options.*.nameEn' => ['nullable', 'string', 'max:60'],
            'optionGroups.*.options.*.extraPrice' => ['required', 'integer', 'between:0,1000000'],
        ];
    }

    private function belongsToProduct(string $table): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($table): void {
            $groups = $this->route('product')?->optionGroups()->with('options')->get() ?? collect();
            $ids = $table === 'options' ? $groups->flatMap->options->pluck('id') : $groups->pluck('id');

            if (! $ids->contains((int) $value)) {
                $fail('Cette option n\'existe plus. Rechargez la page.');
            }
        };
    }
}
