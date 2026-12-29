import { expect, test } from 'vitest';
import { tapsToReplay } from '@/lib/early-taps';

const opensDialog = (tap: string) => tap.startsWith('choisir');

test('keeps every direct add, in the order they were tapped', () => {
    expect(tapsToReplay(['ajouter alouda', 'ajouter limonade'], opensDialog)).toEqual(['ajouter alouda', 'ajouter limonade']);
});

test('opens only the last dialog asked for', () => {
    expect(tapsToReplay(['choisir mine', 'ajouter alouda', 'choisir dholl puri'], opensDialog)).toEqual(['ajouter alouda', 'choisir dholl puri']);
});
