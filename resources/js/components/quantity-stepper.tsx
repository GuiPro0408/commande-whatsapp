import { Icon } from '@/components/icon';
import { MAX_QUANTITY } from '@/lib/cart';
import { texts } from '@/lib/i18n';
import type { Locale } from '@/types';

type StepperProps = { quantity: number; min: number; productName: string; locale: Locale; onChange: (quantity: number) => void };

export function QuantityStepper({ quantity, min, productName, locale, onChange }: StepperProps) {
    const t = texts[locale];
    const button = 'grid size-12 place-items-center rounded-full border-2 border-current disabled:opacity-40';

    return (
        <div role="group" aria-label={`${t.quantity}, ${productName}`} className="flex items-center">
            <button
                type="button"
                className={button}
                disabled={quantity <= min}
                aria-label={quantity === 1 ? t.remove(productName) : t.less(productName)}
                onClick={() => onChange(quantity - 1)}
            >
                <Icon name="minus" />
            </button>
            <output className="w-11 text-center text-xl font-extrabold tabular-nums">{quantity}</output>
            <button type="button" className={button} disabled={quantity >= MAX_QUANTITY} aria-label={t.more(productName)} onClick={() => onChange(quantity + 1)}>
                <Icon name="plus" />
            </button>
        </div>
    );
}
