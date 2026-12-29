<?php

namespace App\Support;

use App\Models\OpeningHour;
use Carbon\CarbonImmutable;
use DateTimeInterface;

/**
 * Horaires de la boutique, toujours lus à l'heure de Maurice.
 * Un créneau est ouvert à l'heure d'ouverture et fermé à l'heure de fermeture.
 */
final class OpeningSchedule
{
    /** @param list<array{weekday: int, opens_at: string, closes_at: string}> $slots */
    public function __construct(private array $slots, private string $timezone = 'Indian/Mauritius') {}

    public static function fromDatabase(): self
    {
        $slots = OpeningHour::query()->get()
            ->map(fn (OpeningHour $hour) => $hour->only(['weekday', 'opens_at', 'closes_at']))
            ->all();

        return new self($slots, config('shop.timezone'));
    }

    public function isOpenAt(DateTimeInterface $moment): bool
    {
        return $this->closesAt($moment) !== null;
    }

    /** Heure de fermeture de la période en cours, ou null si la boutique est fermée. */
    public function closesAt(DateTimeInterface $moment): ?CarbonImmutable
    {
        $moment = $this->local($moment);

        foreach ($this->periodsAround($moment) as [$start, $end]) {
            if ($moment >= $start && $moment < $end) {
                return $end;
            }
        }

        return null;
    }

    /** Prochaine ouverture après ce moment, ou null si aucun horaire n'est réglé. */
    public function nextOpeningAfter(DateTimeInterface $moment): ?CarbonImmutable
    {
        $moment = $this->local($moment);

        foreach ($this->periodsAround($moment) as [$start]) {
            if ($start > $moment) {
                return $start;
            }
        }

        return null;
    }

    /**
     * Quarts d'heure proposés au client, du prochain jusqu'à la fermeture en cours (24 h au plus).
     *
     * @return list<string>
     */
    public function slotsAt(DateTimeInterface $moment): array
    {
        $closesAt = $this->closesAt($moment);

        if ($closesAt === null) {
            return [];
        }

        $moment = $this->local($moment);
        $slot = $moment->startOfMinute()->addMinutes(15 - $moment->minute % 15);
        $end = min($closesAt, $moment->addDay());
        $slots = [];

        while ($slot < $end) {
            $slots[] = $slot->format('H:i');
            $slot = $slot->addMinutes(15);
        }

        return $slots;
    }

    /** L'heure demandée (« HH:MM ») est-elle encore à venir, avant la fermeture en cours ? */
    public function acceptsTime(string $time, DateTimeInterface $moment): bool
    {
        $closesAt = $this->closesAt($moment);

        if ($closesAt === null) {
            return false;
        }

        $moment = $this->local($moment)->startOfMinute();
        $wanted = $moment->setTimeFromTimeString($time);

        return ($wanted < $moment ? $wanted->addDay() : $wanted) < $closesAt;
    }

    /**
     * Ce que le client a besoin de savoir, en heure de Maurice.
     *
     * @return array{open: bool, closesAt: ?string, opensAt: ?array{time: string, weekday: int, inDays: int}}
     */
    public function statusAt(DateTimeInterface $moment): array
    {
        $closesAt = $this->closesAt($moment);
        $opensAt = $closesAt === null ? $this->nextOpeningAfter($moment) : null;

        return [
            'open' => $closesAt !== null,
            'closesAt' => $closesAt?->format('H:i'),
            'opensAt' => $opensAt === null ? null : [
                'time' => $opensAt->format('H:i'),
                'weekday' => $opensAt->isoWeekday(),
                'inDays' => (int) $this->local($moment)->startOfDay()->diffInDays($opensAt->startOfDay()),
            ],
        ];
    }

    /**
     * Périodes de la veille (qui peuvent déborder après minuit) jusqu'à une semaine plus tard,
     * triées, celles qui se touchent étant réunies.
     *
     * @return list<array{CarbonImmutable, CarbonImmutable}>
     */
    private function periodsAround(CarbonImmutable $moment): array
    {
        $periods = [];

        for ($offset = -1; $offset <= 7; $offset++) {
            $day = $moment->startOfDay()->addDays($offset);

            foreach ($this->slots as $slot) {
                if ($slot['weekday'] !== $day->isoWeekday()) {
                    continue;
                }

                $start = $day->setTimeFromTimeString($slot['opens_at']);
                $end = $day->setTimeFromTimeString($slot['closes_at']);
                $periods[] = [$start, $end <= $start ? $end->addDay() : $end];
            }
        }

        usort($periods, fn (array $a, array $b) => $a[0] <=> $b[0]);

        $merged = [];
        foreach ($periods as [$start, $end]) {
            $last = array_key_last($merged);

            if ($last !== null && $start <= $merged[$last][1]) {
                $merged[$last][1] = max($merged[$last][1], $end);
            } else {
                $merged[] = [$start, $end];
            }
        }

        return $merged;
    }

    private function local(DateTimeInterface $moment): CarbonImmutable
    {
        return CarbonImmutable::instance($moment)->setTimezone($this->timezone);
    }
}
