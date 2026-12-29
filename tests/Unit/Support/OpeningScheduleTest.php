<?php

namespace Tests\Unit\Support;

use App\Support\OpeningSchedule;
use Carbon\CarbonImmutable;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/** Repère : le 28 décembre 2026 est un lundi. */
class OpeningScheduleTest extends TestCase
{
    private function schedule(): OpeningSchedule
    {
        return new OpeningSchedule([
            ['weekday' => 1, 'opens_at' => '10:00:00', 'closes_at' => '14:00:00'],
            ['weekday' => 1, 'opens_at' => '17:00:00', 'closes_at' => '20:00:00'],
            ['weekday' => 6, 'opens_at' => '18:00:00', 'closes_at' => '01:00:00'],
        ]);
    }

    private function at(string $time, string $zone = 'Indian/Mauritius'): CarbonImmutable
    {
        return CarbonImmutable::parse($time, $zone);
    }

    public static function moments(): array
    {
        return [
            'une seconde avant l\'ouverture' => ['2026-12-28 09:59:59', false],
            'à l\'heure d\'ouverture' => ['2026-12-28 10:00:00', true],
            'dernière seconde du midi' => ['2026-12-28 13:59:59', true],
            'à l\'heure de fermeture' => ['2026-12-28 14:00:00', false],
            'pendant la pause' => ['2026-12-28 15:30:00', false],
            'le soir' => ['2026-12-28 19:00:00', true],
            'un jour sans horaire' => ['2026-12-29 12:00:00', false],
            'samedi avant minuit' => ['2027-01-02 23:59:00', true],
            'dimanche après minuit' => ['2027-01-03 00:30:00', true],
            'dimanche à la fermeture' => ['2027-01-03 01:00:00', false],
        ];
    }

    #[DataProvider('moments')]
    public function test_open_or_closed(string $time, bool $open): void
    {
        $this->assertSame($open, $this->schedule()->isOpenAt($this->at($time)));
    }

    public function test_server_time_zone_does_not_matter(): void
    {
        // 06:00 UTC = 10:00 à Maurice ; 10:00 UTC = 14:00 à Maurice.
        $this->assertTrue($this->schedule()->isOpenAt($this->at('2026-12-28 06:00', 'UTC')));
        $this->assertFalse($this->schedule()->isOpenAt($this->at('2026-12-28 10:00', 'UTC')));
        // Dimanche 21:00 UTC est déjà lundi 01:00 à Maurice.
        $this->assertSame('2026-12-28 10:00', $this->schedule()->nextOpeningAfter($this->at('2026-12-27 21:00', 'UTC'))->format('Y-m-d H:i'));
    }

    public function test_closing_time_after_midnight(): void
    {
        $this->assertSame('2027-01-03 01:00', $this->schedule()->closesAt($this->at('2027-01-02 22:00'))->format('Y-m-d H:i'));
    }

    public function test_next_opening(): void
    {
        $next = fn (string $time) => $this->schedule()->nextOpeningAfter($this->at($time))->format('Y-m-d H:i');

        $this->assertSame('2026-12-28 17:00', $next('2026-12-28 15:00'));
        $this->assertSame('2027-01-02 18:00', $next('2026-12-28 20:00'));
        $this->assertSame('2027-01-04 10:00', $next('2027-01-03 01:00'));
    }

    public function test_only_slot_of_the_week_reopens_seven_days_later(): void
    {
        $schedule = new OpeningSchedule([['weekday' => 1, 'opens_at' => '10:00', 'closes_at' => '14:00']]);

        $this->assertSame('2027-01-04 10:00', $schedule->nextOpeningAfter($this->at('2026-12-28 14:00'))->format('Y-m-d H:i'));
    }

    public function test_adjoining_slots_are_one_period(): void
    {
        $schedule = new OpeningSchedule([
            ['weekday' => 1, 'opens_at' => '14:00', 'closes_at' => '20:00'],
            ['weekday' => 1, 'opens_at' => '10:00', 'closes_at' => '14:00'],
        ]);

        $this->assertSame('20:00', $schedule->closesAt($this->at('2026-12-28 11:00'))->format('H:i'));
    }

    public function test_without_any_hours_the_shop_is_closed(): void
    {
        $schedule = new OpeningSchedule([]);

        $this->assertFalse($schedule->isOpenAt($this->at('2026-12-28 12:00')));
        $this->assertNull($schedule->nextOpeningAfter($this->at('2026-12-28 12:00')));
    }

    public function test_status_gives_the_closing_time_while_open(): void
    {
        $this->assertSame(
            ['open' => true, 'closesAt' => '20:00', 'opensAt' => null],
            $this->schedule()->statusAt($this->at('2026-12-28 18:00')),
        );
    }

    public function test_status_counts_calendar_days_until_the_next_opening(): void
    {
        $opensAt = fn (string $time) => $this->schedule()->statusAt($this->at($time))['opensAt'];

        $this->assertSame(['time' => '17:00', 'weekday' => 1, 'inDays' => 0], $opensAt('2026-12-28 15:00'));
        $this->assertSame(['time' => '10:00', 'weekday' => 1, 'inDays' => 1], $opensAt('2027-01-03 23:59'));
        $this->assertSame(['time' => '18:00', 'weekday' => 6, 'inDays' => 5], $opensAt('2026-12-28 21:00'));
    }

    public function test_slots_are_the_quarter_hours_left_before_closing(): void
    {
        $slots = fn (string $time) => $this->schedule()->slotsAt($this->at($time));

        $this->assertSame(['19:15', '19:30', '19:45'], $slots('2026-12-28 19:00:00'));
        $this->assertSame(['19:30', '19:45'], $slots('2026-12-28 19:15:01'));
        $this->assertSame([], $slots('2026-12-28 19:50'));
        $this->assertSame([], $slots('2026-12-28 21:00'));
    }

    public function test_slots_continue_after_midnight(): void
    {
        $slots = $this->schedule()->slotsAt($this->at('2027-01-02 23:40'));

        $this->assertSame(['23:45', '00:00', '00:15', '00:30', '00:45'], $slots);
    }

    public function test_slots_of_a_shop_that_never_closes_stop_after_a_day(): void
    {
        $everyDay = array_map(fn (int $day) => ['weekday' => $day, 'opens_at' => '00:00', 'closes_at' => '00:00'], range(1, 7));

        $slots = (new OpeningSchedule($everyDay))->slotsAt($this->at('2026-12-28 12:00'));

        $this->assertCount(95, $slots);
    }

    public static function requestedTimes(): array
    {
        return [
            'plus tard ce soir' => ['19:45', '2026-12-28 18:00', true],
            'la minute en cours' => ['18:00', '2026-12-28 18:00:40', true],
            'déjà passée' => ['17:30', '2026-12-28 18:00', false],
            'à la fermeture' => ['20:00', '2026-12-28 18:00', false],
            'pendant la pause de midi' => ['15:00', '2026-12-28 13:00', false],
            'au prochain service' => ['18:00', '2026-12-28 13:00', false],
            'après minuit, encore ouvert' => ['00:30', '2027-01-02 22:00', true],
            'après minuit, fermé' => ['01:00', '2027-01-02 22:00', false],
            'boutique fermée' => ['18:00', '2026-12-28 15:00', false],
        ];
    }

    #[DataProvider('requestedTimes')]
    public function test_requested_time_must_fall_before_closing(string $time, string $now, bool $accepted): void
    {
        $this->assertSame($accepted, $this->schedule()->acceptsTime($time, $this->at($now)));
    }
}
