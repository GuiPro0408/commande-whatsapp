import { Plate } from '@/components/plate';
import { formatPrice, texts } from '@/lib/i18n';
import type { Locale, Product } from '@/types';

export function ProductRow({ product, locale, eager }: { product: Product; locale: Locale; eager: boolean }) {
    const t = texts[locale];

    return (
        <li className="flex items-center gap-4 border-b-2 border-petrol py-3 pr-5 pl-3.5 lg:px-0">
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
        </li>
    );
}
