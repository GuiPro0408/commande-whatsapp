<?php

namespace Tests\Feature\Console\Commands;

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

    private function setOwner(string $email, string $password): void
    {
        $this->artisan('shop:owner')
            ->expectsQuestion('E-mail du commerçant', $email)
            ->expectsQuestion('Mot de passe', $password)
            ->expectsQuestion('Mot de passe, encore une fois', $password)
            ->assertSuccessful();
    }
}
