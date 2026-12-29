<?php

namespace Tests\Feature\Http\Controllers\Merchant;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_category_goes_last(): void
    {
        $this->actingAs(User::factory()->create());
        Category::factory()->create(['position' => 3]);

        $response = $this->post('/gestion/categories', ['nameFr' => 'Desserts', 'nameEn' => '']);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('categories', ['name_fr' => 'Desserts', 'name_en' => null, 'position' => 4]);
    }

    public function test_category_is_renamed(): void
    {
        $this->actingAs(User::factory()->create());
        $category = Category::factory()->create();

        $this->put("/gestion/categories/{$category->id}", ['nameFr' => 'Boissons', 'nameEn' => 'Drinks']);

        $this->assertSame(['Boissons', 'Drinks'], [$category->refresh()->name_fr, $category->name_en]);
    }

    public function test_category_with_products_is_not_deleted(): void
    {
        $this->actingAs(User::factory()->create());
        $category = Category::factory()->has(Product::factory())->create();

        $response = $this->delete("/gestion/categories/{$category->id}");

        $response->assertRedirect();
        $this->assertModelExists($category);
    }

    public function test_empty_category_is_deleted(): void
    {
        $this->actingAs(User::factory()->create());
        $category = Category::factory()->create();

        $this->delete("/gestion/categories/{$category->id}");

        $this->assertModelMissing($category);
    }

    public function test_category_moves_down(): void
    {
        $this->actingAs(User::factory()->create());
        [$first, $second] = Category::factory()->count(2)->sequence(['position' => 0], ['position' => 1])->create();

        $this->patch("/gestion/categories/{$first->id}/position", ['direction' => 'down']);

        $this->assertSame([$second->id, $first->id], Category::query()->orderBy('position')->pluck('id')->all());
    }
}
