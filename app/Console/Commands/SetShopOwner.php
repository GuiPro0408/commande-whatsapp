<?php

namespace App\Console\Commands;

use App\Models\Shop;
use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

use function Laravel\Prompts\password;
use function Laravel\Prompts\text;

/**
 * Seul moyen de créer le compte du commerçant, ou d'en changer l'e-mail et le mot de passe.
 */
#[Signature('shop:owner')]
#[Description('Crée le compte du commerçant, ou change son e-mail et son mot de passe')]
class SetShopOwner extends Command
{
    private const MIN_PASSWORD_LENGTH = 12;

    public function handle(): int
    {
        $owner = User::query()->oldest('id')->first() ?? new User;

        $email = text(
            label: 'E-mail du commerçant',
            default: $owner->email ?? '',
            required: true,
            validate: fn (string $value) => filter_var($value, FILTER_VALIDATE_EMAIL) ? null : 'Cet e-mail n\'est pas valable.',
        );

        $password = password(
            label: 'Mot de passe',
            required: true,
            validate: fn (string $value) => Str::length($value) >= self::MIN_PASSWORD_LENGTH ? null : 'Au moins '.self::MIN_PASSWORD_LENGTH.' caractères.',
            hint: 'Au moins '.self::MIN_PASSWORD_LENGTH.' caractères. Il ne s\'affiche pas.',
        );

        password(
            label: 'Mot de passe, encore une fois',
            required: true,
            validate: fn (string $value) => $value === $password ? null : 'Les deux mots de passe sont différents.',
        );

        // Le nouveau jeton déconnecte les appareils qui avaient gardé la connexion.
        $owner->forceFill([
            'name' => 'Commerçant',
            'email' => Str::lower($email),
            'password' => $password,
            'remember_token' => Str::random(60),
        ])->save();

        // Sans données de démonstration, le commerce n'existe pas encore : tout se règle ensuite dans l'espace commerçant.
        Shop::query()->firstOr(fn () => Shop::create(['name' => config('app.name')]));

        $this->components->info('Compte enregistré. Connexion : '.route('login'));

        return self::SUCCESS;
    }
}
