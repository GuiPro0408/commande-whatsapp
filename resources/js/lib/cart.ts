import type { CartLine, Category, Checkout, Locale, Product, ProductOption } from '@/types';

export const MAX_QUANTITY = 50;
const MAX_LINES = 50;

export type PricedLine = {
    key: string;
    line: CartLine;
    product: Product;
    options: ProductOption[];
    unitPrice: number;
    total: number;
};

/** Deux ajouts identiques, quel que soit l'ordre des options, forment une seule ligne. */
export function lineKey(line: Pick<CartLine, 'productId' | 'optionIds'>): string {
    return `${line.productId}:${[...line.optionIds].sort((a, b) => a - b).join(',')}`;
}

export function addLine(cart: CartLine[], added: CartLine): CartLine[] {
    const key = lineKey(added);
    const existing = cart.find((line) => lineKey(line) === key);

    if (existing) {
        return setQuantity(cart, key, existing.quantity + added.quantity);
    }

    return cart.length >= MAX_LINES ? cart : [...cart, added];
}

/** Une quantité de 0 retire la ligne. */
export function setQuantity(cart: CartLine[], key: string, quantity: number): CartLine[] {
    return cart
        .map((line) => (lineKey(line) === key ? { ...line, quantity: Math.min(quantity, MAX_QUANTITY) } : line))
        .filter((line) => line.quantity > 0);
}

/** Options choisies dans l'ordre du menu, ou null si le choix n'est pas valable. */
export function chosenOptions(product: Product, optionIds: number[]): ProductOption[] | null {
    const chosen: ProductOption[] = [];

    for (const group of product.optionGroups) {
        const inGroup = group.options.filter((option) => optionIds.includes(option.id));

        if (!group.multiple && group.options.length > 0 && inGroup.length !== 1) {
            return null;
        }

        chosen.push(...inGroup);
    }

    return chosen.length === optionIds.length ? chosen : null;
}

/** Choix proposé d'emblée : la première option de chaque groupe obligatoire. */
export function defaultOptionIds(product: Product): number[] {
    return product.optionGroups.flatMap((group) => (group.multiple ? [] : group.options.slice(0, 1).map((option) => option.id)));
}

/** Associe le panier au menu reçu du serveur ; ce qui n'y est plus est laissé de côté. */
export function priceLines(cart: CartLine[], menu: Category[]): PricedLine[] {
    const products = new Map(menu.flatMap((category) => category.products).map((product) => [product.id, product]));

    return cart.flatMap((line) => {
        const product = products.get(line.productId);
        const options = product && chosenOptions(product, line.optionIds);

        if (!product || !options) {
            return [];
        }

        const unitPrice = options.reduce((sum, option) => sum + option.extraPrice, product.price);

        return [{ key: lineKey(line), line, product, options, unitPrice, total: unitPrice * line.quantity }];
    });
}

/** Les articles épuisés ne comptent pas. */
export function cartSubtotal(lines: PricedLine[]): number {
    return lines.reduce((sum, { product, total }) => (product.soldOut ? sum : sum + total), 0);
}

export function countItems(cart: CartLine[]): number {
    return cart.reduce((sum, line) => sum + line.quantity, 0);
}

/** Relit un panier du stockage local, qui peut être ancien ou abîmé. */
export function parseCart(raw: unknown): CartLine[] {
    if (!Array.isArray(raw)) {
        return [];
    }

    const isId = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0;

    return raw
        .filter(
            (line): line is CartLine =>
                typeof line === 'object' &&
                line !== null &&
                isId(line.productId) &&
                Array.isArray(line.optionIds) &&
                line.optionIds.every(isId) &&
                isId(line.quantity) &&
                line.quantity <= MAX_QUANTITY,
        )
        .slice(0, MAX_LINES)
        .map(({ productId, optionIds, quantity }) => ({ productId, optionIds, quantity }));
}

export const emptyCheckout: Checkout = { mode: 'pickup', zoneId: null, time: null, name: '', address: '', note: '' };

/** L'heure n'est pas relue : elle n'a de sens que pour la visite en cours. */
export function parseCheckout(raw: unknown): Checkout {
    if (typeof raw !== 'object' || raw === null) {
        return emptyCheckout;
    }

    const saved = raw as Record<string, unknown>;
    const text = (value: unknown) => (typeof value === 'string' ? value : '');

    return {
        mode: saved.mode === 'delivery' ? 'delivery' : 'pickup',
        zoneId: Number.isSafeInteger(saved.zoneId) ? (saved.zoneId as number) : null,
        time: null,
        name: text(saved.name),
        address: text(saved.address),
        note: text(saved.note),
    };
}

/** Tout ce que le serveur reçoit. Jamais le prénom, l'adresse ni la note. */
export function quotePayload(cart: CartLine[], checkout: Checkout, locale: Locale) {
    return {
        locale,
        mode: checkout.mode,
        zoneId: checkout.mode === 'delivery' ? checkout.zoneId : null,
        time: checkout.time,
        lines: cart.map(({ productId, optionIds, quantity }) => ({ productId, optionIds, quantity })),
    };
}
