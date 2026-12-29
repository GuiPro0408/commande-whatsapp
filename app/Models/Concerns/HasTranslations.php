<?php

namespace App\Models\Concerns;

trait HasTranslations
{
    /** Le français est toujours rempli ; l'anglais peut manquer. */
    public function translated(string $field, string $locale): ?string
    {
        $value = $this->getAttribute("{$field}_{$locale}");

        return filled($value) ? $value : $this->getAttribute("{$field}_fr");
    }
}
