<?php

namespace App\Http\Controllers;

use App\Models\DeliveryZone;
use App\Models\Shop;
use App\Support\OpeningSchedule;
use App\Support\PublicMenu;
use Illuminate\Support\Facades\App;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    public function __invoke(string $locale): Response
    {
        App::setLocale($locale);

        $schedule = OpeningSchedule::fromDatabase();
        $now = now();
        $shop = Shop::current();

        return Inertia::render('menu', [
            'locale' => $locale,
            'shop' => [
                'name' => $shop->name,
                'whatsapp' => $shop->whatsAppNumber(),
                'demo' => config('shop.demo'),
                'status' => $schedule->statusAt($now),
                'slots' => $schedule->slotsAt($now),
            ],
            'zones' => DeliveryZone::query()->orderBy('position')->orderBy('id')->get(['id', 'name', 'fee']),
            'menu' => (new PublicMenu($locale))->categories(),
        ]);
    }
}
