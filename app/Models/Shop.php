<?php

namespace App\Models;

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
}
