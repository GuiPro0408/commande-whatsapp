<?php

namespace Tests\Feature\Http\Controllers;

use App\Models\DeliveryZone;
use App\Models\OpeningHour;
use App\Models\Option;
use App\Models\OptionGroup;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class QuoteControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Lundi 28 décembre 2026, midi à Maurice.
        $this->travelTo('2026-12-28 08:00:00 UTC');
    }

    public function test_total_adds_options_quantities_and_delivery_fee(): void
    {
        $this->openToday();
        $noodles = Product::factory()->create(['name_fr' => 'Mine frite', 'price' => 130]);
        $large = $this->option($noodles, 40, 'Grande');
        $extras = OptionGroup::factory()->for($noodles)->create(['multiple' => true, 'position' => 1]);
        $egg = Option::factory()->for($extras, 'group')->create(['name_fr' => 'Œuf au plat', 'extra_price' => 20]);
        $double = Option::factory()->for($extras, 'group')->create(['name_fr' => 'Double garniture', 'extra_price' => 50]);
        $cake = Product::factory()->create(['name_fr' => 'Gâteau d’anniversaire', 'price' => 1900]);
        $zone = DeliveryZone::factory()->create(['fee' => 75]);

        $response = $this->quote([
            $this->line($noodles, [$double->id, $egg->id, $large->id], 3),
            $this->line($cake),
        ], ['mode' => 'delivery', 'zoneId' => $zone->id, 'time' => '18:30']);

        // (130 + 40 + 20 + 50) × 3 = 720 ; 720 + 1900 = 2620 ; + 75 de livraison = 2695.
        $response->assertOk()->assertExactJson([
            'ok' => true,
            'problems' => [],
            'lines' => [
                ['name' => 'Mine frite', 'options' => ['Grande', 'Œuf au plat', 'Double garniture'], 'quantity' => 3, 'unitPrice' => 240, 'total' => 720],
                ['name' => 'Gâteau d’anniversaire', 'options' => [], 'quantity' => 1, 'unitPrice' => 1900, 'total' => 1900],
            ],
            'subtotal' => 2620,
            'deliveryFee' => 75,
            'total' => 2695,
        ]);
    }

    public function test_pickup_is_free_even_when_a_zone_is_sent(): void
    {
        $this->openToday();
        $zone = DeliveryZone::factory()->create(['fee' => 75]);

        $response = $this->quote([$this->line(Product::factory()->create(['price' => 60]))], ['zoneId' => $zone->id]);

        $response->assertOk()->assertJson(['ok' => true, 'deliveryFee' => 0, 'total' => 60]);
    }

    public function test_price_sent_by_the_browser_is_ignored(): void
    {
        $this->openToday();
        $line = $this->line(Product::factory()->create(['price' => 60]));

        $response = $this->quote([[...$line, 'price' => 1, 'unitPrice' => 1, 'total' => 1]], ['total' => 1]);

        $response->assertOk()->assertJson(['ok' => true, 'total' => 60]);
    }

    public function test_sold_out_product_is_refused_and_not_charged(): void
    {
        $this->openToday();
        $available = Product::factory()->create(['price' => 60]);
        $soldOut = Product::factory()->create(['price' => 90, 'sold_out' => true]);

        $response = $this->quote([$this->line($available), $this->line($soldOut)]);

        $response->assertOk()->assertJson([
            'ok' => false,
            'problems' => [['code' => 'sold_out', 'line' => 1]],
            'total' => 60,
        ]);
    }

    public function test_deleted_product_is_refused(): void
    {
        $this->openToday();
        $product = Product::factory()->create();
        $line = $this->line($product);
        $product->delete();

        $response = $this->quote([$line]);

        $response->assertOk()->assertJson(['ok' => false, 'problems' => [['code' => 'unavailable', 'line' => 0]], 'total' => 0]);
    }

    public function test_invalid_option_choices_are_refused(): void
    {
        $this->openToday();
        $product = Product::factory()->create();
        $size = OptionGroup::factory()->for($product)->create();
        [$regular, $large] = Option::factory()->count(2)->for($size, 'group')->create()->modelKeys();
        $foreign = $this->option(Product::factory()->create(), 0)->id;

        $response = $this->quote([
            $this->line($product, []),
            $this->line($product, [$regular, $large]),
            $this->line($product, [$regular, $regular]),
            $this->line($product, [$regular, $foreign]),
            $this->line($product, [$regular]),
        ]);

        $response->assertOk()->assertJsonCount(1, 'lines')->assertJsonPath('problems', [
            ['code' => 'unavailable', 'line' => 0],
            ['code' => 'unavailable', 'line' => 1],
            ['code' => 'unavailable', 'line' => 2],
            ['code' => 'unavailable', 'line' => 3],
        ]);
    }

    public function test_order_is_refused_while_the_shop_is_closed(): void
    {
        $this->openToday();
        $line = $this->line(Product::factory()->create());
        $this->travelTo('2026-12-28 16:00:00 UTC'); // 20 h à Maurice, heure de fermeture

        $response = $this->quote([$line]);

        $response->assertOk()->assertJson(['ok' => false, 'problems' => [['code' => 'closed', 'line' => null]]]);
    }

    public function test_time_that_has_passed_is_refused(): void
    {
        $this->openToday();

        $response = $this->quote([$this->line(Product::factory()->create())], ['time' => '11:45']);

        $response->assertOk()->assertJson(['ok' => false, 'problems' => [['code' => 'time_unavailable', 'line' => null]]]);
    }

    public function test_deleted_delivery_zone_is_refused(): void
    {
        $this->openToday();
        $zone = DeliveryZone::factory()->create();
        $zone->delete();

        $response = $this->quote([$this->line(Product::factory()->create())], ['mode' => 'delivery', 'zoneId' => $zone->id]);

        $response->assertOk()->assertJson(['ok' => false, 'problems' => [['code' => 'zone_unavailable', 'line' => null]]]);
    }

    public static function malformedOrders(): array
    {
        return [
            'panier vide' => [['lines' => []], 'lines'],
            'quantité nulle' => [['lines' => [['productId' => 1, 'optionIds' => [], 'quantity' => 0]]], 'lines.0.quantity'],
            'quantité négative' => [['lines' => [['productId' => 1, 'optionIds' => [], 'quantity' => -2]]], 'lines.0.quantity'],
            'quantité trop grande' => [['lines' => [['productId' => 1, 'optionIds' => [], 'quantity' => 51]]], 'lines.0.quantity'],
            'livraison sans zone' => [['mode' => 'delivery'], 'zoneId'],
            'mode inconnu' => [['mode' => 'drone'], 'mode'],
            'heure illisible' => [['time' => '25:99'], 'time'],
        ];
    }

    #[DataProvider('malformedOrders')]
    public function test_malformed_order_returns_422(array $overrides, string $field): void
    {
        $response = $this->quote([['productId' => 1, 'optionIds' => [], 'quantity' => 1]], $overrides);

        $response->assertUnprocessable()->assertJsonValidationErrors($field);
    }

    public function test_customer_details_are_neither_returned_nor_tracked(): void
    {
        $this->openToday();

        $response = $this->quote([$this->line(Product::factory()->create())], ['name' => 'Prénom-Secret', 'address' => 'Adresse-Secrète']);

        $response->assertOk()->assertDontSee('Secret')->assertDontSee('Secr');
        $this->assertSame([], $response->headers->getCookies());
    }

    private function openToday(): void
    {
        OpeningHour::factory()->create(['weekday' => 1, 'opens_at' => '10:00', 'closes_at' => '20:00']);
    }

    private function option(Product $product, int $extraPrice, string $name = 'Normale'): Option
    {
        $group = OptionGroup::factory()->for($product)->create();

        return Option::factory()->for($group, 'group')->create(['name_fr' => $name, 'extra_price' => $extraPrice]);
    }

    /** @param list<int> $optionIds */
    private function line(Product $product, array $optionIds = [], int $quantity = 1): array
    {
        return ['productId' => $product->id, 'optionIds' => $optionIds, 'quantity' => $quantity];
    }

    private function quote(array $lines, array $overrides = []): TestResponse
    {
        return $this->postJson('/quote', ['locale' => 'fr', 'mode' => 'pickup', 'lines' => $lines, ...$overrides]);
    }
}
