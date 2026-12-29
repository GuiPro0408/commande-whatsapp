<?php

namespace App\Http\Requests\Merchant;

use Illuminate\Foundation\Http\FormRequest;

class OpeningHoursRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Une fermeture avant l'ouverture veut dire « le lendemain » : 18:00 à 01:00.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'slots' => ['present', 'array', 'list', 'max:28'],
            'slots.*.weekday' => ['required', 'integer', 'between:1,7'],
            'slots.*.opensAt' => ['required', 'date_format:H:i'],
            'slots.*.closesAt' => ['required', 'date_format:H:i', 'different:slots.*.opensAt'],
        ];
    }
}
