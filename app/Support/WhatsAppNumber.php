<?php

namespace App\Support;

/**
 * Numéro au format attendu par wa.me : indicatif du pays et chiffres seulement.
 */
final class WhatsAppNumber
{
    private const MAURITIUS = '230';

    /** Rend null si le numéro ne peut pas être valable : mieux vaut aucun lien qu'un inconnu contacté. */
    public static function normalize(?string $number): ?string
    {
        $digits = preg_replace('/^00/', '', preg_replace('/\D/', '', $number ?? ''));

        // Numéro mauricien écrit sans indicatif : 7 chiffres (fixe) ou 8 (mobile).
        if (in_array(strlen($digits), [7, 8], true)) {
            $digits = self::MAURITIUS.$digits;
        }

        return preg_match('/^[1-9]\d{9,14}$/', $digits) ? $digits : null;
    }
}
