export type Locale = 'fr' | 'en';

/** Heures au format « HH:MM », déjà à l'heure de Maurice. */
export type ShopStatus = {
    open: boolean;
    closesAt: string | null;
    opensAt: { time: string; weekday: number; inDays: number } | null;
};

/** `slots` : quarts d'heure encore possibles avant la fermeture. */
export type Shop = { name: string; demo: boolean; whatsapp: string | null; status: ShopStatus; slots: string[] };

export type DeliveryZone = { id: number; name: string; fee: number };

export type ProductOption = { id: number; name: string; extraPrice: number };

/** `multiple` : suppléments libres. Sinon, un choix obligatoire. */
export type OptionGroup = { id: number; name: string; multiple: boolean; options: ProductOption[] };

export type Product = {
    id: number;
    name: string;
    description: string | null;
    price: number;
    startingPrice: number;
    priceVaries: boolean;
    photo: string | null;
    soldOut: boolean;
    optionGroups: OptionGroup[];
};

export type Category = { id: number; name: string; products: Product[] };

/** Le panier ne garde aucun prix : seulement ce qui a été choisi. */
export type CartLine = { productId: number; optionIds: number[]; quantity: number };

export type Mode = 'pickup' | 'delivery';

/** Reste dans le navigateur ; seuls `mode`, `zoneId` et `time` servent au calcul du serveur. */
export type Checkout = {
    mode: Mode;
    zoneId: number | null;
    time: string | null;
    name: string;
    address: string;
    note: string;
};

export type ProblemCode = 'closed' | 'sold_out' | 'unavailable' | 'zone_unavailable' | 'time_unavailable';

export type Quote = {
    ok: boolean;
    problems: { code: ProblemCode; line: number | null }[];
    lines: { name: string; options: string[]; quantity: number; unitPrice: number; total: number }[];
    subtotal: number;
    deliveryFee: number;
    total: number;
};
