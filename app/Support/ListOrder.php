<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

/**
 * Ordre d'une liste triée par « position ».
 */
final class ListOrder
{
    /**
     * Échange un élément avec son voisin, puis renumérote la liste.
     *
     * @param  Builder<covariant Model>  $siblings
     */
    public static function move(Model $item, Builder $siblings, string $direction): void
    {
        DB::transaction(function () use ($item, $siblings, $direction): void {
            $ids = $siblings->orderBy('position')->orderBy('id')->lockForUpdate()->pluck('id')->all();
            $from = array_search($item->getKey(), $ids, true);
            $to = $from + ($direction === 'up' ? -1 : 1);

            if (isset($ids[$to])) {
                [$ids[$from], $ids[$to]] = [$ids[$to], $ids[$from]];
            }

            foreach ($ids as $position => $id) {
                $item->newQuery()->whereKey($id)->update(['position' => $position]);
            }
        });
    }
}
