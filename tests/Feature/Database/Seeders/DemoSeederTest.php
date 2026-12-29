<?php

namespace Tests\Feature\Database\Seeders;

use App\Models\Product;
use App\Models\Shop;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_products_all_have_an_image(): void
    {
        Storage::fake('public');

        $this->seed(DemoSeeder::class);

        $this->assertDatabaseCount('products', 13);
        Storage::disk('public')->assertExists(Product::query()->pluck('photo_path')->all());
    }

    public function test_demo_does_not_touch_an_existing_shop(): void
    {
        Shop::factory()->create(['name' => 'Vrai commerce']);

        $this->seed(DemoSeeder::class);

        $this->assertDatabaseCount('shops', 1);
        $this->assertDatabaseCount('products', 0);
    }
}
