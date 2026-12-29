<?php

namespace Tests\Feature\Http\Controllers\Merchant;

use App\Models\DeliveryZone;
use App\Models\OpeningHour;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SettingsControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_shop_name_and_number_are_saved_in_a_usable_format(): void
    {
        $this->actingAs(User::factory()->create());
        $shop = Shop::factory()->create();

        $response = $this->put('/gestion/reglages/boutique', ['name' => 'Chez Test', 'whatsapp' => '5000 0000']);

        $response->assertSessionHasNoErrors();
        $this->assertSame(['Chez Test', '23050000000'], [$shop->refresh()->name, $shop->whatsapp_number]);
    }

    public function test_unusable_number_is_refused_and_the_old_one_kept(): void
    {
        $this->actingAs(User::factory()->create());
        $shop = Shop::factory()->create(['whatsapp_number' => '23050000000']);

        $response = $this->put('/gestion/reglages/boutique', ['name' => 'Chez Test', 'whatsapp' => '123']);

        $response->assertSessionHasErrors('whatsapp');
        $this->assertSame('23050000000', $shop->refresh()->whatsapp_number);
    }

    public function test_new_hours_replace_the_old_ones_and_open_the_shop(): void
    {
        $this->withoutVite();
        $this->actingAs(User::factory()->create());
        Shop::factory()->create();
        OpeningHour::factory()->create(['weekday' => 1, 'opens_at' => '10:00', 'closes_at' => '20:00']);
        $this->travelTo('2027-01-02 20:30:00 UTC'); // dimanche, 0 h 30 à Maurice

        $response = $this->put('/gestion/reglages/horaires', ['slots' => [['weekday' => 6, 'opensAt' => '18:00', 'closesAt' => '01:00']]]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseCount('opening_hours', 1);
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('shop.status.open', true)->where('shop.status.closesAt', '01:00'));
    }

    public static function invalidSlots(): array
    {
        return [
            'jour inconnu' => [['weekday' => 8, 'opensAt' => '10:00', 'closesAt' => '20:00'], 'slots.0.weekday'],
            'heure illisible' => [['weekday' => 1, 'opensAt' => '10h', 'closesAt' => '20:00'], 'slots.0.opensAt'],
            'même heure' => [['weekday' => 1, 'opensAt' => '10:00', 'closesAt' => '10:00'], 'slots.0.closesAt'],
        ];
    }

    #[DataProvider('invalidSlots')]
    public function test_invalid_hours_are_refused_and_the_old_ones_kept(array $slot, string $field): void
    {
        $this->actingAs(User::factory()->create());
        $current = OpeningHour::factory()->create();

        $response = $this->put('/gestion/reglages/horaires', ['slots' => [$slot]]);

        $response->assertSessionHasErrors($field);
        $this->assertModelExists($current);
    }

    public function test_zones_are_updated_added_and_removed(): void
    {
        $this->actingAs(User::factory()->create());
        $kept = DeliveryZone::factory()->create(['fee' => 50]);
        $removed = DeliveryZone::factory()->create();

        $response = $this->put('/gestion/reglages/livraison', ['zones' => [
            ['name' => 'Nouvelle', 'fee' => '1,000'],
            ['id' => $kept->id, 'name' => 'Gardée', 'fee' => 75],
        ]]);

        $response->assertSessionHasNoErrors();
        $this->assertSame([['Nouvelle', 1000], ['Gardée', 75]], DeliveryZone::query()->orderBy('position')->get()->map(fn (DeliveryZone $zone) => [$zone->name, $zone->fee])->all());
        $this->assertModelExists($kept);
        $this->assertModelMissing($removed);
    }

    public function test_removing_every_zone_stops_delivery(): void
    {
        $this->actingAs(User::factory()->create());
        DeliveryZone::factory()->create();

        $response = $this->put('/gestion/reglages/livraison', ['zones' => []]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseCount('delivery_zones', 0);
    }
}
