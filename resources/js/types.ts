export type Locale = 'fr' | 'en';

/** Heures au format « HH:MM », déjà à l'heure de Maurice. */
export type ShopStatus = {
    open: boolean;
    closesAt: string | null;
    opensAt: { time: string; weekday: number; inDays: number } | null;
};

export type Shop = { name: string; demo: boolean; status: ShopStatus };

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
