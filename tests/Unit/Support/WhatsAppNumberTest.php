<?php

namespace Tests\Unit\Support;

use App\Support\WhatsAppNumber;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/** Les numéros sont des suites de chiffres fabriquées, jamais appelées. */
class WhatsAppNumberTest extends TestCase
{
    public static function numbers(): array
    {
        return [
            'format international' => ['+230 5000 0000', '23050000000'],
            'préfixe 00' => ['00230 5000-0000', '23050000000'],
            'mobile mauricien sans indicatif' => ['5000 0000', '23050000000'],
            'fixe mauricien sans indicatif' => ['400 0000', '2304000000'],
            'autre pays' => ['+33 6 00 00 00 00', '33600000000'],
            'vide' => ['', null],
            'absent' => [null, null],
            'sans chiffre' => ['à remplir', null],
            'trop court' => ['12345', null],
            'trop long' => ['1234567890123456', null],
            'zéro en tête' => ['0600000000', null],
        ];
    }

    #[DataProvider('numbers')]
    public function test_number_is_normalized_or_refused(?string $number, ?string $expected): void
    {
        $this->assertSame($expected, WhatsAppNumber::normalize($number));
    }
}
