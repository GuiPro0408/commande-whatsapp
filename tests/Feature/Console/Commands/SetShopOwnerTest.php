<?php

namespace Tests\Feature\Console\Commands;

use App\Models\Shop;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SetShopOwnerTest extends TestCase
{
    use RefreshDatabase;

    public function test_command_creates_the_only_account_then_replaces_it(): void
    {
        $this->setOwner('Premier@Example.com', 'premier-mot-de-passe');
        $this->setOwner('second@example.com', 'second-mot-de-passe');

        $this->assertDatabaseCount('users', 1);
        $owner = User::query()->sole();
        $this->assertSame('second@example.com', $owner->email);
        $this->assertTrue(Hash::check('second-mot-de-passe', $owner->password));
    }

    public function test_command_makes_an_empty_installation_usable(): void
    {
        config(['app.name' => 'Snack Test']);

        $this->setOwner('commerce@example.com', 'un-long-mot-de-passe');

        $this->assertSame('Snack Test', Shop::query()->sole()->name);
        $this->withoutVite()->get('/')->assertOk();
        $this->actingAs(User::query()->sole())->get(route('merchant.settings.edit'))->assertOk();
    }

    public function test_command_keeps_the_existing_shop(): void
    {
        Shop::factory()->create(['name' => 'Déjà là']);

        $this->setOwner('commerce@example.com', 'un-long-mot-de-passe');

        $this->assertSame('Déjà là', Shop::query()->sole()->name);
    }

    private function setOwner(string $email, string $password): void
    {
        $this->artisan('shop:owner')
            ->expectsQuestion('E-mail du commerçant', $email)
            ->expectsQuestion('Mot de passe', $password)
            ->expectsQuestion('Mot de passe, encore une fois', $password)
            ->assertSuccessful();
    }
}
