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

        return Inertia::render('menu', [
            'locale' => $locale,
            'shop' => [
                'name' => Shop::current()->name,
                'demo' => config('shop.demo'),
                'status' => $schedule->statusAt($now),
                'slots' => $schedule->slotsAt($now),
            ],
            'zones' => DeliveryZone::query()->orderBy('position')->orderBy('id')->get(['id', 'name', 'fee']),
            'menu' => (new PublicMenu($locale))->categories(),
        ]);
    }
}
