import { describe, expect, it } from 'vitest';
import { describeStatus, formatPrice, formatTime } from './i18n';

const plain = (text: string) => text.replaceAll('\u00a0', ' ');
const opensAt = (inDays: number, weekday: number, time = '10:00') => ({
    open: false,
    closesAt: null,
    opensAt: { time, weekday, inDays },
});

describe('formatPrice', () => {
    it.each([
        [0, 'Rs 0'],
        [45, 'Rs 45'],
        [1900, 'Rs 1,900'],
        [1250000, 'Rs 1,250,000'],
    ])('%i → %s', (amount, expected) => expect(plain(formatPrice(amount))).toBe(expected));
});

describe('formatTime', () => {
    it.each([
        ['20:00', '20 h', '8 pm'],
        ['09:30', '9 h 30', '9:30 am'],
        ['12:00', '12 h', '12 pm'],
        ['00:00', 'minuit', 'midnight'],
        ['00:15', '0 h 15', '12:15 am'],
    ])('%s → %s / %s', (time, french, english) => {
        expect(plain(formatTime(time, 'fr'))).toBe(french);
        expect(plain(formatTime(time, 'en'))).toBe(english);
    });
});

describe('describeStatus', () => {
    it('gives the closing time while open', () => {
        const status = { open: true, closesAt: '20:00', opensAt: null };

        expect(plain(describeStatus(status, 'fr'))).toBe('Ouvert jusqu’à 20 h');
        expect(plain(describeStatus(status, 'en'))).toBe('Open until 8 pm');
    });

    it.each([
        [0, 1, 'Fermé, ouvre à 10 h', 'Closed, opens at 10 am'],
        [1, 2, 'Fermé, ouvre demain à 10 h', 'Closed, opens tomorrow at 10 am'],
        [3, 6, 'Fermé, ouvre samedi à 10 h', 'Closed, opens Saturday at 10 am'],
        [7, 1, 'Fermé, ouvre lundi prochain à 10 h', 'Closed, opens next Monday at 10 am'],
    ])('opens in %i days', (inDays, weekday, french, english) => {
        expect(plain(describeStatus(opensAt(inDays, weekday), 'fr'))).toBe(french);
        expect(plain(describeStatus(opensAt(inDays, weekday), 'en'))).toBe(english);
    });

    it('stays clear when no hours are set', () => {
        const status = { open: false, closesAt: null, opensAt: null };

        expect(describeStatus(status, 'fr')).toBe('Fermé pour le moment');
        expect(describeStatus(status, 'en')).toBe('Closed for now');
    });
});
