<?php

namespace App\Models;

use App\Support\WhatsAppNumber;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'whatsapp_number'])]
class Shop extends Model
{
    use HasFactory;

    /** L'unique commerce de l'application. */
    public static function current(): self
    {
        return self::query()->oldest('id')->firstOrFail();
    }

    /** Le numéro de démonstration ne sert jamais à un vrai commerce. */
    public function whatsAppNumber(): ?string
    {
        return WhatsAppNumber::normalize($this->whatsapp_number)
            ?? (config('shop.demo') ? WhatsAppNumber::normalize(config('shop.demo_whatsapp')) : null);
    }
}
