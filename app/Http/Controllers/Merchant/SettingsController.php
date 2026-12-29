<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\DeliveryZonesRequest;
use App\Http\Requests\Merchant\OpeningHoursRequest;
use App\Models\DeliveryZone;
use App\Models\OpeningHour;
use App\Models\Shop;
use App\Support\WhatsAppNumber;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(): Response
    {
        $shop = Shop::current();

        return Inertia::render('merchant/settings', [
            'shop' => ['name' => $shop->name, 'whatsapp' => $shop->whatsapp_number],
            'slots' => OpeningHour::query()->orderBy('weekday')->orderBy('opens_at')->get()
                ->map(fn (OpeningHour $hour) => [
                    'weekday' => $hour->weekday,
                    'opensAt' => substr($hour->opens_at, 0, 5),
                    'closesAt' => substr($hour->closes_at, 0, 5),
                ])->all(),
            'zones' => DeliveryZone::query()->orderBy('position')->orderBy('id')->get(['id', 'name', 'fee']),
        ]);
    }

    public function shop(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:40'],
            'whatsapp' => ['nullable', 'string', 'max:30', function (string $attribute, mixed $value, Closure $fail): void {
                if (WhatsAppNumber::normalize($value) === null) {
                    $fail('Ce numéro n\'est pas valable. Exemple de format : +230 5XXX XXXX.');
                }
            }],
        ]);

        Shop::current()->update(['name' => $data['name'], 'whatsapp_number' => WhatsAppNumber::normalize($data['whatsapp'] ?? null)]);
        Inertia::flash('success', 'Boutique enregistrée.');

        return back();
    }

    public function hours(OpeningHoursRequest $request): RedirectResponse
    {
        $slots = $request->validated('slots');

        DB::transaction(function () use ($slots): void {
            OpeningHour::query()->delete();

            foreach ($slots as $slot) {
                OpeningHour::create(['weekday' => $slot['weekday'], 'opens_at' => $slot['opensAt'], 'closes_at' => $slot['closesAt']]);
            }
        });
        Inertia::flash('success', 'Horaires enregistrés.');

        return back();
    }

    public function zones(DeliveryZonesRequest $request): RedirectResponse
    {
        $zones = $request->validated('zones');

        DB::transaction(function () use ($zones): void {
            DeliveryZone::query()->whereNotIn('id', array_filter(array_column($zones, 'id')))->delete();

            foreach ($zones as $position => $zone) {
                DeliveryZone::query()->updateOrCreate(
                    ['id' => $zone['id'] ?? null],
                    ['name' => $zone['name'], 'fee' => $zone['fee'], 'position' => $position],
                );
            }
        });
        Inertia::flash('success', 'Livraison enregistrée.');

        return back();
    }
}
