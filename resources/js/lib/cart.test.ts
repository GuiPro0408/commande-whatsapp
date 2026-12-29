import { describe, expect, it } from 'vitest';
import type { Category, Product } from '@/types';
import { addLine, cartSubtotal, chosenOptions, countItems, defaultOptionIds, parseCart, parseCheckout, priceLines, quotePayload, setQuantity } from './cart';

const product = (overrides: Partial<Product>): Product => ({
    id: 1,
    name: 'Produit',
    description: null,
    price: 100,
    startingPrice: 100,
    priceVaries: false,
    photo: null,
    soldOut: false,
    optionGroups: [],
    ...overrides,
});

const noodles = product({
    id: 1,
    price: 130,
    optionGroups: [
        { id: 1, name: 'Taille', multiple: false, options: [{ id: 11, name: 'Normale', extraPrice: 0 }, { id: 12, name: 'Grande', extraPrice: 40 }] },
        { id: 2, name: 'Suppléments', multiple: true, options: [{ id: 21, name: 'Œuf', extraPrice: 20 }, { id: 22, name: 'Double', extraPrice: 50 }] },
    ],
});
const cake = product({ id: 2, price: 1900 });
const soldOut = product({ id: 3, price: 90, soldOut: true });
const menu: Category[] = [{ id: 1, name: 'Tout', products: [noodles, cake, soldOut] }];

describe('panier', () => {
    it('réunit deux ajouts identiques, quel que soit l’ordre des options', () => {
        const cart = addLine([{ productId: 1, optionIds: [12, 21], quantity: 1 }], { productId: 1, optionIds: [21, 12], quantity: 2 });

        expect(cart).toEqual([{ productId: 1, optionIds: [12, 21], quantity: 3 }]);
    });

    it('sépare le même produit avec d’autres options', () => {
        const cart = addLine([{ productId: 1, optionIds: [11], quantity: 1 }], { productId: 1, optionIds: [12], quantity: 1 });

        expect(cart).toHaveLength(2);
        expect(countItems(cart)).toBe(2);
    });

    it('retire la ligne à zéro et plafonne à 50, la limite du serveur', () => {
        const cart = [{ productId: 2, optionIds: [], quantity: 49 }];

        expect(setQuantity(cart, '2:', 0)).toEqual([]);
        expect(addLine(cart, { productId: 2, optionIds: [], quantity: 5 })[0]?.quantity).toBe(50);
    });
});

describe('prix', () => {
    it('ajoute les options et multiplie par la quantité', () => {
        const lines = priceLines(
            [
                { productId: 1, optionIds: [12, 21, 22], quantity: 3 },
                { productId: 2, optionIds: [], quantity: 1 },
            ],
            menu,
        );

        // Même exemple que le test du serveur : 240 × 3 + 1900.
        expect(lines.map((line) => line.total)).toEqual([720, 1900]);
        expect(cartSubtotal(lines)).toBe(2620);
    });

    it('montre un article épuisé sans le compter', () => {
        const lines = priceLines([{ productId: 3, optionIds: [], quantity: 2 }], menu);

        expect(lines).toHaveLength(1);
        expect(cartSubtotal(lines)).toBe(0);
    });

    it('laisse de côté un produit ou une option qui n’est plus au menu', () => {
        const cart = [
            { productId: 99, optionIds: [], quantity: 1 },
            { productId: 1, optionIds: [11, 99], quantity: 1 },
        ];

        expect(priceLines(cart, menu)).toEqual([]);
    });
});

describe('choix des options', () => {
    it('exige un seul choix par groupe obligatoire', () => {
        expect(chosenOptions(noodles, [])).toBeNull();
        expect(chosenOptions(noodles, [11, 12])).toBeNull();
        expect(chosenOptions(noodles, [21, 11])?.map((option) => option.id)).toEqual([11, 21]);
    });

    it('propose d’emblée un choix valable, sans supplément', () => {
        expect(defaultOptionIds(noodles)).toEqual([11]);
    });
});

describe('stockage local', () => {
    it('ignore un panier abîmé', () => {
        const valid = { productId: 1, optionIds: [11], quantity: 2 };

        expect(parseCart('texte')).toEqual([]);
        expect(parseCart([null, { productId: 'x' }, { ...valid, quantity: 0 }, { ...valid, quantity: 1.5 }, { ...valid, quantity: 999 }, valid])).toEqual([valid]);
    });

    it('oublie l’heure et répare des coordonnées incomplètes', () => {
        expect(parseCheckout({ mode: 'delivery', zoneId: 4, time: '18:00', name: 'Anaïs', address: 7 })).toEqual({
            mode: 'delivery', zoneId: 4, time: null, name: 'Anaïs', address: '', note: '',
        });
    });
});

describe('demande envoyée au serveur', () => {
    const checkout = { mode: 'pickup' as const, zoneId: 4, time: '18:00', name: 'Anaïs', address: '12 rue Exemple', note: 'Sans oignon' };

    it('ne contient ni prénom, ni adresse, ni note', () => {
        const payload = quotePayload([{ productId: 1, optionIds: [11], quantity: 1 }], { ...checkout, mode: 'delivery' }, 'fr');

        expect(payload).toEqual({
            locale: 'fr', mode: 'delivery', zoneId: 4, time: '18:00',
            lines: [{ productId: 1, optionIds: [11], quantity: 1 }],
        });
    });

    it('n’envoie pas de zone pour un retrait', () => {
        expect(quotePayload([], checkout, 'fr').zoneId).toBeNull();
    });
});
