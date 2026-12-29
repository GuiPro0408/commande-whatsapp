import { Icon } from '@/components/icon';
import { Plate } from '@/components/plate';
import { formatPrice, texts } from '@/lib/i18n';
import type { Locale, Product } from '@/types';

type ProductRowProps = {
    product: Product;
    locale: Locale;
    eager: boolean;
    canOrder: boolean;
    quantityInCart: number;
    onPick: (product: Product) => void;
};

export function ProductRow({ product, locale, eager, canOrder, quantityInCart, onPick }: ProductRowProps) {
    const t = texts[locale];
    const hasOptions = product.optionGroups.length > 0;

    return (
        <li className="flex items-center gap-4 border-b-2 border-petrol py-3 pr-4 pl-3.5 lg:px-0">
            <Plate photo={product.photo} name={product.name} dimmed={product.soldOut} eager={eager} />
            <div className="min-w-0 flex-1">
                <h3 className="text-[1.3rem] leading-tight font-extrabold text-balance">{product.name}</h3>
                {product.description && <p className="mt-0.5 leading-snug text-pretty">{product.description}</p>}
                {product.soldOut ? (
                    <p className="mt-1.5 w-max -rotate-2 rounded-md bg-chilli px-2.5 py-0.5 font-extrabold text-white">{t.soldOut}</p>
                ) : (
                    <p className="mt-1 text-[1.3rem] leading-tight font-extrabold">
                        {product.priceVaries && `${t.from} `}
                        {formatPrice(product.startingPrice)}
                    </p>
                )}
            </div>
            {canOrder && !product.soldOut && (
                <button
                    type="button"
                    onClick={() => onPick(product)}
                    aria-haspopup={hasOptions ? 'dialog' : undefined}
                    aria-label={`${hasOptions ? t.choose(product.name) : t.add(product.name)}${quantityInCart ? ` (${quantityInCart})` : ''}`}
                    className="relative grid size-14 shrink-0 place-items-center rounded-full bg-petrol text-turmeric"
                >
                    <Icon name="plus" />
                    {quantityInCart > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 grid h-7 min-w-7 place-items-center rounded-full border-2 border-petrol bg-white px-1 font-extrabold text-petrol tabular-nums">
                            {quantityInCart}
                        </span>
                    )}
                </button>
            )}
        </li>
    );
}
