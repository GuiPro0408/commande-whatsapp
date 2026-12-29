<?php

namespace App\Http\Requests\Merchant;

use App\Support\RupeeInput;
use Illuminate\Foundation\Http\FormRequest;

class DeliveryZonesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $zones = $this->input('zones');

        if (is_array($zones)) {
            $this->merge(['zones' => array_map(
                fn (mixed $zone) => is_array($zone) ? [...$zone, 'fee' => RupeeInput::normalize($zone['fee'] ?? null)] : $zone,
                $zones,
            )]);
        }
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'zones' => ['present', 'array', 'list', 'max:30'],
            'zones.*.id' => ['nullable', 'integer', 'exists:delivery_zones,id'],
            'zones.*.name' => ['required', 'string', 'max:80'],
            'zones.*.fee' => ['required', 'integer', 'between:0,1000000'],
        ];
    }
}
