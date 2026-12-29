<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Ne reçoit que le contenu du panier. Le prénom, l'adresse et la note du client
 * ne sont ni attendus ni lus : ils restent dans son navigateur.
 */
class QuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'locale' => ['required', 'in:fr,en'],
            'mode' => ['required', 'in:pickup,delivery'],
            'zoneId' => ['nullable', 'required_if:mode,delivery', 'integer'],
            'time' => ['nullable', 'date_format:H:i'],
            'lines' => ['required', 'list', 'max:50'],
            'lines.*.productId' => ['required', 'integer'],
            'lines.*.optionIds' => ['present', 'list', 'max:50'],
            'lines.*.optionIds.*' => ['integer'],
            'lines.*.quantity' => ['required', 'integer', 'between:1,50'],
        ];
    }
}
