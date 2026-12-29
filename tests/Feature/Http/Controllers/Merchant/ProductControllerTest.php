<?php

namespace Tests\Feature\Http\Controllers\Merchant;

use App\Models\Category;
use App\Models\Option;
use App\Models\OptionGroup;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProductControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_pages_show_french_names_and_saved_options(): void
    {
        $this->withoutVite();
        $this->actingAs(User::factory()->create());
        $product = Product::factory()->create(['name_fr' => 'Samoussas', 'sold_out' => true]);
        Option::factory()->for(OptionGroup::factory()->for($product), 'group')->create(['name_fr' => 'Poulet', 'extra_price' => 15]);

        $list = $this->get('/gestion');
        $form = $this->get("/gestion/produits/{$product->id}");

        $list->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('merchant/products')
            ->where('categories.0.products.0.name', 'Samoussas')
            ->where('categories.0.products.0.soldOut', true));
        $form->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('merchant/product-form')
            ->where('product.optionGroups.0.options.0.nameFr', 'Poulet')
            ->where('product.optionGroups.0.options.0.extraPrice', 15));
    }

    public function test_product_is_created_with_its_options_at_the_end_of_its_category(): void
    {
        $this->actingAs(User::factory()->create());
        $category = Category::factory()->create();
        Product::factory()->for($category)->create(['position' => 4]);

        $response = $this->post('/gestion/produits', $this->payload($category, [
            'nameFr' => 'Mine frite',
            'price' => 'Rs 1,900',
            'optionGroups' => [
                ['nameFr' => 'Taille', 'multiple' => '0', 'options' => [
                    ['nameFr' => 'Normale', 'extraPrice' => ''],
                    ['nameFr' => 'Grande', 'nameEn' => 'Large', 'extraPrice' => '40'],
                ]],
            ],
        ]));

        $response->assertRedirect('/gestion')->assertSessionHasNoErrors();
        $product = Product::query()->where('name_fr', 'Mine frite')->sole();
        $this->assertSame([1900, 5], [$product->price, $product->position]);
        $group = $product->optionGroups()->sole();
        $this->assertFalse($group->multiple);
        $this->assertSame([['Normale', null, 0], ['Grande', 'Large', 40]], $group->options->map(fn (Option $option) => [$option->name_fr, $option->name_en, $option->extra_price])->all());
    }

    public function test_update_keeps_the_ids_of_kept_options_and_deletes_the_others(): void
    {
        $this->actingAs(User::factory()->create());
        $product = Product::factory()->create();
        $size = OptionGroup::factory()->for($product)->create();
        $regular = Option::factory()->for($size, 'group')->create(['name_fr' => 'Normale']);
        $large = Option::factory()->for($size, 'group')->create(['name_fr' => 'Grande']);
        $removedGroup = OptionGroup::factory()->for($product)->create();

        $response = $this->put("/gestion/produits/{$product->id}", $this->payload($product->category, [
            'optionGroups' => [['id' => $size->id, 'nameFr' => 'Portion', 'multiple' => false, 'options' => [
                ['nameFr' => 'Petite', 'extraPrice' => 0],
                ['id' => $large->id, 'nameFr' => 'Très grande', 'extraPrice' => 60],
            ]]],
        ]));

        $response->assertSessionHasNoErrors();
        $this->assertSame('Portion', $size->refresh()->name_fr);
        $this->assertSame(['Petite', 'Très grande'], $size->options()->pluck('name_fr')->all());
        $this->assertSame(60, $large->refresh()->extra_price);
        $this->assertModelMissing($regular);
        $this->assertModelMissing($removedGroup);
    }

    public function test_options_of_another_product_cannot_be_taken_over(): void
    {
        $this->actingAs(User::factory()->create());
        $product = Product::factory()->create();
        $foreign = Option::factory()->create(['name_fr' => 'Intouchable']);

        $response = $this->put("/gestion/produits/{$product->id}", $this->payload($product->category, [
            'optionGroups' => [['id' => $foreign->option_group_id, 'nameFr' => 'Volé', 'multiple' => false, 'options' => [
                ['id' => $foreign->id, 'nameFr' => 'Volé', 'extraPrice' => 0],
            ]]],
        ]));

        $response->assertSessionHasErrors(['optionGroups.0.id', 'optionGroups.0.options.0.id']);
        $this->assertSame('Intouchable', $foreign->refresh()->name_fr);
    }

    public static function invalidFields(): array
    {
        return [
            'sans nom' => [['nameFr' => ''], 'nameFr', 'À remplir.'],
            'prix avec centimes' => [['price' => '12.50'], 'price', 'Indiquez un nombre entier, sans centimes.'],
            'prix négatif' => [['price' => '-5'], 'price', 'Indiquez un nombre entre 0 et 1000000.'],
            'catégorie inconnue' => [['categoryId' => 999999], 'categoryId', 'Ce choix n\'existe plus. Rechargez la page.'],
            'liste sans choix' => [['optionGroups' => [['nameFr' => 'Taille', 'multiple' => false]]], 'optionGroups.0.options', 'Ajoutez au moins un choix à cette liste.'],
        ];
    }

    #[DataProvider('invalidFields')]
    public function test_invalid_product_is_refused_with_a_clear_message(array $overrides, string $field, string $message): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post('/gestion/produits', $this->payload(Category::factory()->create(), $overrides));

        $response->assertSessionHasErrors([$field => $message]);
        $this->assertDatabaseCount('products', 0);
    }

    public function test_sold_out_can_be_set_twice_without_flipping_back(): void
    {
        $this->actingAs(User::factory()->create());
        $product = Product::factory()->create();

        $this->patch("/gestion/produits/{$product->id}/disponibilite", ['soldOut' => true]);
        $this->patch("/gestion/produits/{$product->id}/disponibilite", ['soldOut' => true]);

        $this->assertTrue($product->refresh()->sold_out);
    }

    public function test_product_moves_within_its_own_category(): void
    {
        $this->actingAs(User::factory()->create());
        $category = Category::factory()->create();
        // Mêmes positions au départ : l'ordre doit quand même devenir net.
        [$first, $second, $third] = Product::factory()->count(3)->for($category)->create(['position' => 0]);
        $elsewhere = Product::factory()->create(['position' => 7]);

        $this->patch("/gestion/produits/{$third->id}/position", ['direction' => 'up']);
        $this->patch("/gestion/produits/{$first->id}/position", ['direction' => 'up']);

        $this->assertSame([$first->id, $third->id, $second->id], $category->products()->pluck('id')->all());
        $this->assertSame(7, $elsewhere->refresh()->position);
    }

    public function test_photo_becomes_a_light_square_and_replaces_the_old_one(): void
    {
        Storage::fake('public')->put('products/ancienne.webp', 'x');
        $this->actingAs(User::factory()->create());
        $product = Product::factory()->create(['photo_path' => 'products/ancienne.webp']);

        $response = $this->put("/gestion/produits/{$product->id}", $this->payload($product->category, [
            'photo' => UploadedFile::fake()->image('plat.jpg', 1200, 800),
        ]));

        $response->assertSessionHasNoErrors();
        $path = $product->refresh()->photo_path;
        $this->assertStringEndsWith('.webp', $path);
        [$width, $height, $type] = getimagesizefromstring(Storage::disk('public')->get($path));
        $this->assertSame([448, 448, IMAGETYPE_WEBP], [$width, $height, $type]);
        Storage::disk('public')->assertMissing('products/ancienne.webp');
    }

    public function test_saving_without_a_new_photo_keeps_the_current_one(): void
    {
        Storage::fake('public')->put('products/actuelle.webp', 'x');
        $this->actingAs(User::factory()->create());
        $product = Product::factory()->create(['photo_path' => 'products/actuelle.webp']);

        $this->put("/gestion/produits/{$product->id}", $this->payload($product->category));

        $this->assertSame('products/actuelle.webp', $product->refresh()->photo_path);
        Storage::disk('public')->assertExists('products/actuelle.webp');
    }

    public static function refusedFiles(): array
    {
        return [
            'SVG, qui peut contenir du script' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'],
            'PHP déguisé en photo' => ['photo.jpg', '<?php echo 1;'],
        ];
    }

    #[DataProvider('refusedFiles')]
    public function test_file_that_is_not_a_photo_is_refused(string $name, string $contents): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->create());

        $response = $this->post('/gestion/produits', $this->payload(Category::factory()->create(), [
            'photo' => UploadedFile::fake()->createWithContent($name, $contents),
        ]));

        $response->assertSessionHasErrors('photo');
        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_deleting_a_product_deletes_its_photo_and_options(): void
    {
        Storage::fake('public')->put('products/plat.webp', 'x');
        $this->actingAs(User::factory()->create());
        $product = Product::factory()->create(['photo_path' => 'products/plat.webp']);
        $option = Option::factory()->for(OptionGroup::factory()->for($product), 'group')->create();

        $response = $this->delete("/gestion/produits/{$product->id}");

        $response->assertRedirect('/gestion');
        $this->assertModelMissing($product);
        $this->assertModelMissing($option);
        Storage::disk('public')->assertMissing('products/plat.webp');
    }

    /** @return array<string, mixed> */
    private function payload(Category $category, array $overrides = []): array
    {
        return ['categoryId' => $category->id, 'nameFr' => 'Samoussas', 'price' => 50, 'soldOut' => false, ...$overrides];
    }
}
