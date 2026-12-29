<?php

namespace Tests\Feature\Http\Controllers;

use App\Models\Category;
use App\Models\OpeningHour;
use App\Models\Option;
use App\Models\OptionGroup;
use App\Models\Product;
use App\Models\Shop;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MenuControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
        Shop::factory()->create(['name' => 'Chez Test']);
    }

    public function test_menu_is_ordered_and_hides_empty_categories(): void
    {
        $drinks = Category::factory()->create(['name_fr' => 'Boissons', 'position' => 2]);
        $savoury = Category::factory()->create(['name_fr' => 'Salé', 'position' => 1]);
        Category::factory()->create(['name_fr' => 'Vide', 'position' => 0]);
        Product::factory()->for($drinks)->create();
        Product::factory()->for($savoury)->create(['name_fr' => 'Deuxième', 'position' => 2]);
        Product::factory()->for($savoury)->create(['name_fr' => 'Premier', 'position' => 1]);

        $response = $this->get('/fr');

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('menu')
            ->where('shop.name', 'Chez Test')
            ->has('menu', 2)
            ->where('menu.0.name', 'Salé')
            ->where('menu.0.products.0.name', 'Premier')
            ->where('menu.0.products.1.name', 'Deuxième')
            ->where('menu.1.name', 'Boissons'));
    }

    public function test_english_menu_falls_back_to_french_when_a_translation_is_missing(): void
    {
        $category = Category::factory()->create(['name_fr' => 'Salé', 'name_en' => 'Savoury']);
        Product::factory()->for($category)->create([
            'name_fr' => 'Gâteau piment', 'name_en' => '', 'description_fr' => 'Six pièces', 'description_en' => null,
        ]);

        $response = $this->get('/');

        $response->assertOk()->assertSee('<html lang="en">', false)->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'en')
            ->where('menu.0.name', 'Savoury')
            ->where('menu.0.products.0.name', 'Gâteau piment')
            ->where('menu.0.products.0.description', 'Six pièces'));
    }

    public function test_starting_price_includes_the_cheapest_required_choice_but_not_extras(): void
    {
        $product = Product::factory()->create(['price' => 100]);
        $size = OptionGroup::factory()->for($product)->create();
        Option::factory()->for($size, 'group')->create(['extra_price' => 40]);
        Option::factory()->for($size, 'group')->create(['extra_price' => 10]);
        $extras = OptionGroup::factory()->for($product)->create(['multiple' => true]);
        Option::factory()->for($extras, 'group')->create(['extra_price' => 5]);

        $response = $this->get('/fr');

        $response->assertInertia(fn (Assert $page) => $page
            ->where('menu.0.products.0.startingPrice', 110)
            ->where('menu.0.products.0.priceVaries', true));
    }

    public function test_price_does_not_vary_when_required_choices_cost_the_same(): void
    {
        $chilli = OptionGroup::factory()->for(Product::factory()->create(['price' => 45]))->create();
        Option::factory()->count(2)->for($chilli, 'group')->create(['extra_price' => 0]);

        $response = $this->get('/fr');

        $response->assertInertia(fn (Assert $page) => $page
            ->where('menu.0.products.0.startingPrice', 45)
            ->where('menu.0.products.0.priceVaries', false));
    }

    public function test_sold_out_product_stays_visible_and_is_marked(): void
    {
        Product::factory()->create(['sold_out' => true]);

        $response = $this->get('/fr');

        $response->assertInertia(fn (Assert $page) => $page->where('menu.0.products.0.soldOut', true));
    }

    public function test_status_follows_mauritius_time(): void
    {
        OpeningHour::factory()->create(['weekday' => 1, 'opens_at' => '10:00', 'closes_at' => '20:00']);
        $this->travelTo('2026-12-28 05:59:00 UTC');

        $closed = $this->get('/fr');
        $this->travelTo('2026-12-28 06:00:00 UTC');
        $open = $this->get('/fr');

        $closed->assertInertia(fn (Assert $page) => $page
            ->where('shop.status.open', false)
            ->where('shop.status.opensAt', ['time' => '10:00', 'weekday' => 1, 'inDays' => 0]));
        $open->assertInertia(fn (Assert $page) => $page
            ->where('shop.status.open', true)
            ->where('shop.status.closesAt', '20:00'));
    }

    public function test_visitor_receives_no_cookie(): void
    {
        $response = $this->get('/fr');

        $response->assertOk();
        $this->assertSame([], $response->headers->getCookies());
    }

    public function test_shop_number_takes_precedence_over_the_demo_number(): void
    {
        config(['shop.demo' => true, 'shop.demo_whatsapp' => '+230 5999 9999']);

        $demoNumber = $this->get('/fr');
        Shop::current()->update(['whatsapp_number' => '5000 0000']);
        $ownNumber = $this->get('/fr');

        $demoNumber->assertInertia(fn (Assert $page) => $page->where('shop.whatsapp', '23059999999'));
        $ownNumber->assertInertia(fn (Assert $page) => $page->where('shop.whatsapp', '23050000000'));
    }

    public function test_real_shop_never_uses_the_demo_number(): void
    {
        config(['shop.demo' => false, 'shop.demo_whatsapp' => '+230 5999 9999']);

        $response = $this->get('/fr');

        $response->assertInertia(fn (Assert $page) => $page->where('shop.whatsapp', null));
    }
}
