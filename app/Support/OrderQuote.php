<?php

namespace App\Support;

use App\Models\DeliveryZone;
use App\Models\Option;
use App\Models\OptionGroup;
use App\Models\Product;
use DateTimeInterface;
use Illuminate\Support\Collection;

/**
 * Prix et disponibilité d'une commande, d'après la base et elle seule.
 */
final class OrderQuote
{
    /**
     * @param  array{locale: string, mode: string, zoneId?: ?int, time?: ?string, lines: list<array{productId: int, optionIds: list<int>, quantity: int}>}  $order
     * @return array{ok: bool, problems: list<array{code: string, line: ?int}>, lines: list<array{name: string, options: list<string>, quantity: int, unitPrice: int, total: int}>, subtotal: int, deliveryFee: int, total: int}
     */
    public function calculate(array $order, DateTimeInterface $now): array
    {
        $problems = $this->scheduleProblems($order['time'] ?? null, $now);
        $products = Product::query()
            ->with('optionGroups.options')
            ->findMany(array_column($order['lines'], 'productId'))
            ->keyBy('id');

        $lines = [];
        foreach ($order['lines'] as $index => $line) {
            $product = $products->get((int) $line['productId']);
            $options = $product ? $this->chosenOptions($product, $line['optionIds']) : null;

            if ($product === null || $options === null) {
                $problems[] = ['code' => 'unavailable', 'line' => $index];

                continue;
            }

            if ($product->sold_out) {
                $problems[] = ['code' => 'sold_out', 'line' => $index];

                continue;
            }

            $unitPrice = $product->price + (int) $options->sum('extra_price');
            $lines[] = [
                'name' => $product->translated('name', $order['locale']),
                'options' => $options->map(fn (Option $option) => $option->translated('name', $order['locale']))->values()->all(),
                'quantity' => (int) $line['quantity'],
                'unitPrice' => $unitPrice,
                'total' => $unitPrice * (int) $line['quantity'],
            ];
        }

        $deliveryFee = 0;
        if ($order['mode'] === 'delivery') {
            $zone = DeliveryZone::query()->find($order['zoneId']);
            $deliveryFee = $zone->fee ?? 0;

            if ($zone === null) {
                $problems[] = ['code' => 'zone_unavailable', 'line' => null];
            }
        }

        $subtotal = array_sum(array_column($lines, 'total'));

        return [
            'ok' => $problems === [],
            'problems' => $problems,
            'lines' => $lines,
            'subtotal' => $subtotal,
            'deliveryFee' => $deliveryFee,
            'total' => $subtotal + $deliveryFee,
        ];
    }

    /** @return list<array{code: string, line: null}> */
    private function scheduleProblems(?string $time, DateTimeInterface $now): array
    {
        $schedule = OpeningSchedule::fromDatabase();

        if (! $schedule->isOpenAt($now)) {
            return [['code' => 'closed', 'line' => null]];
        }

        if ($time !== null && ! $schedule->acceptsTime($time, $now)) {
            return [['code' => 'time_unavailable', 'line' => null]];
        }

        return [];
    }

    /**
     * Options choisies, dans l'ordre du menu ; null si le choix n'est pas valable :
     * option inconnue ou en double, choix obligatoire absent ou multiple.
     *
     * @param  list<int>  $optionIds
     * @return ?Collection<int, Option>
     */
    private function chosenOptions(Product $product, array $optionIds): ?Collection
    {
        $chosen = collect();

        foreach ($product->optionGroups as $group) {
            /** @var OptionGroup $group */
            $inGroup = $group->options->whereIn('id', $optionIds);

            if (! $group->multiple && $group->options->isNotEmpty() && $inGroup->count() !== 1) {
                return null;
            }

            $chosen = $chosen->concat($inGroup);
        }

        return $chosen->count() === count($optionIds) ? $chosen : null;
    }
}
