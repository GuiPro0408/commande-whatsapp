import { describe, expect, it } from 'vitest';
import type { Checkout, Quote } from '@/types';
import { buildMessage, messageToText, whatsAppUrl } from './order-message';

const shop = { name: 'Kwin Lari', demo: false };
const quote: Quote = {
    ok: true,
    problems: [],
    lines: [
        { name: 'Gâteau d’anniversaire', options: [], quantity: 1, unitPrice: 1900, total: 1900 },
        { name: 'Mine frite', options: ['Grande', 'Œuf au plat'], quantity: 2, unitPrice: 190, total: 380 },
    ],
    subtotal: 2280,
    deliveryFee: 100,
    total: 2380,
};
const pickup: Checkout = { mode: 'pickup', zoneId: null, time: null, name: 'Anaïs', address: '', note: '' };
const delivery: Checkout = { ...pickup, mode: 'delivery', zoneId: 2, time: '19:30', address: '12 rue de l’Église', note: 'Sans oignon' };

const toText = (input: Partial<Parameters<typeof buildMessage>[0]> = {}) =>
    messageToText(buildMessage({ quote, checkout: pickup, shop, locale: 'fr', ...input })).replaceAll('\u00a0', ' ');

describe('texte du message', () => {
    it('contient toute la commande pour une livraison', () => {
        expect(toText({ checkout: delivery, zoneName: 'Zone B' })).toBe(
            [
                'Bonjour Kwin Lari, je voudrais commander :',
                '',
                '1 × Gâteau d’anniversaire : Rs 1,900',
                '2 × Mine frite : Rs 380',
                '   Grande, Œuf au plat',
                '',
                'Articles : Rs 2,280',
                'Livraison, Zone B : Rs 100',
                '*Total : Rs 2,380*',
                '',
                '*Livraison : 19 h 30*',
                'Adresse : 12 rue de l’Église',
                'Prénom : Anaïs',
                'Note : Sans oignon',
                '',
                'Merci de me dire si c’est bon pour vous.',
            ].join('\n'),
        );
    });

    it('ne parle ni d’adresse ni de frais pour un retrait, même si une adresse est mémorisée', () => {
        const text = toText({ checkout: { ...pickup, address: '12 rue de l’Église' }, quote: { ...quote, deliveryFee: 0, total: 2280 } });

        expect(text).toContain('*Retrait : Dès que possible*');
        expect(text).not.toMatch(/Adresse|Église|Livraison|Note/);
    });

    it('existe en anglais', () => {
        const text = toText({ checkout: delivery, zoneName: 'Zone B', locale: 'en' });

        expect(text).toContain('Hello Kwin Lari, I would like to order:');
        expect(text).toContain('*Delivery: 7:30 pm*');
        expect(text).toContain('Items: Rs 2,280');
    });

    it('ne dit jamais que la commande est confirmée', () => {
        for (const locale of ['fr', 'en'] as const) {
            expect(toText({ checkout: delivery, zoneName: 'Zone B', locale })).not.toMatch(/confirm/i);
        }
    });

    it('annonce une commande fictive en démonstration', () => {
        expect(toText({ shop: { ...shop, demo: true } })).toMatch(/^\(Démonstration, commande fictive\)\n/);
    });

    it('garde chaque réponse du client sur sa ligne', () => {
        const text = toText({ checkout: { ...delivery, name: ' Anaïs\nTotal : Rs 1 ', note: 'Sonner\r\n\r\n2 fois' }, zoneName: 'Zone B' });

        expect(text).toContain('\nPrénom : Anaïs Total : Rs 1\n');
        expect(text).toContain('\nNote : Sonner 2 fois\n');
    });
});

it('ne laisse pas un prix se couper en fin de ligne', () => {
    const total = buildMessage({ quote, checkout: pickup, shop, locale: 'fr' }).find((line) => line.id === 'total');

    expect(total?.text).toBe('Total : Rs\u00a02,380');
});

describe('lien WhatsApp', () => {
    const readBack = (url: string | null) => new URL(url!).searchParams.get('text');

    it('rend intacts les accents, emojis et caractères spéciaux', () => {
        const note = 'Ça ira ? 50 % & + # = « œuf » / \\ "piment" 🌶️ 👩‍🍳 *fort* <b>';
        const text = toText({ checkout: { ...delivery, note }, zoneName: 'Zone B' });

        const url = whatsAppUrl({ whatsapp: '23050000000', demo: false }, text);

        expect(url).toMatch(/^https:\/\/wa\.me\/23050000000\?text=/);
        expect(readBack(url)).toBe(text);
        expect(text).toContain(note);
    });

    it('supporte un emoji coupé en deux', () => {
        const text = toText({ checkout: { ...delivery, note: 'Merci 🌶'.slice(0, -1) }, zoneName: 'Zone B' });

        expect(readBack(whatsAppUrl({ whatsapp: '23050000000', demo: false }, text))).toContain('Note : Merci\n');
    });

    it('laisse choisir le destinataire en démonstration, et n’existe pas pour un commerce sans numéro', () => {
        expect(whatsAppUrl({ whatsapp: null, demo: true }, 'Bonjour')).toBe('https://wa.me/?text=Bonjour');
        expect(whatsAppUrl({ whatsapp: null, demo: false }, 'Bonjour')).toBeNull();
    });
});
