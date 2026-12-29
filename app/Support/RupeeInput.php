<?php

namespace App\Support;

/**
 * Montant tapé par le commerçant : « 1,900 », « Rs 1 900 » ou « 1900 ».
 */
final class RupeeInput
{
    /** Retire seulement ce qui est sans ambiguïté ; le reste (« 12.50 ») sera refusé par la validation. */
    public static function normalize(mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }

        $compact = preg_replace('/^Rs\.?|\s/iu', '', trim($value));

        return preg_match('/^\d{1,3}(,\d{3})+$/', $compact) ? str_replace(',', '', $compact) : $compact;
    }
}
