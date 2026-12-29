import { useState } from 'react';
import { Icon } from '@/components/icon';
import { QuantityStepper } from '@/components/quantity-stepper';
import { chosenOptions, defaultOptionIds } from '@/lib/cart';
import { formatPrice, texts } from '@/lib/i18n';
import type { CartLine, Locale, OptionGroup, Product } from '@/types';

type ProductSheetProps = { product: Product; locale: Locale; onAdd: (line: CartLine) => void; onClose: () => void };

export function ProductSheet({ product, locale, onAdd, onClose }: ProductSheetProps) {
    const t = texts[locale];
    const [optionIds, setOptionIds] = useState(() => defaultOptionIds(product));
    const [quantity, setQuantity] = useState(1);
    const options = chosenOptions(product, optionIds);
    const unitPrice = (options ?? []).reduce((sum, option) => sum + option.extraPrice, product.price);

    const toggle = (group: OptionGroup, optionId: number) => {
        const groupIds = group.options.map((option) => option.id);

        setOptionIds((current) => {
            if (!group.multiple) {
                return [...current.filter((id) => !groupIds.includes(id)), optionId];
            }

            return current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId];
        });
    };

    return (
        <form
            className="flex max-h-[calc(90dvh-6px)] flex-col lg:h-dvh lg:max-h-none"
            onSubmit={(event) => {
                event.preventDefault();

                if (options) {
                    onAdd({ productId: product.id, optionIds, quantity });
                }
            }}
        >
            <div className="flex items-center justify-between gap-4 border-b-4 border-petrol py-3 pr-3 pl-5">
                <h2 id="titre-produit" className="font-sign text-[1.7rem] leading-none tracking-[-0.02em] text-balance">
                    {product.name}
                </h2>
                <button type="button" onClick={onClose} aria-label={t.close} className="grid size-12 shrink-0 place-items-center rounded-full">
                    <Icon name="close" />
                </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
                {product.optionGroups.map((group) => (
                    <fieldset key={group.id} className="pt-5">
                        <legend className="contents">
                            <span className="text-xl font-extrabold">{group.name}</span>
                            <span className="ml-2">{group.multiple ? t.severalChoices : t.oneChoice}</span>
                        </legend>
                        <div className="mt-2">
                            {group.options.map((option) => (
                                <label key={option.id} className="flex min-h-14 cursor-pointer items-center gap-4 border-b-2 border-petrol/20 py-2 text-lg font-semibold">
                                    <input
                                        type={group.multiple ? 'checkbox' : 'radio'}
                                        name={`groupe-${group.id}`}
                                        checked={optionIds.includes(option.id)}
                                        onChange={() => toggle(group, option.id)}
                                        className="size-7 shrink-0 accent-petrol"
                                    />
                                    <span className="flex-1">{option.name}</span>
                                    {option.extraPrice > 0 && <span className="font-extrabold">+ {formatPrice(option.extraPrice)}</span>}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                ))}
            </div>

            <div className="flex items-center gap-4 border-t-4 border-petrol px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <QuantityStepper quantity={quantity} min={1} productName={product.name} locale={locale} onChange={setQuantity} />
                <button type="submit" disabled={!options} className="flex min-h-15 flex-1 flex-wrap items-center justify-center gap-x-2 rounded-xl bg-petrol px-3 text-lg font-extrabold text-white disabled:opacity-40">
                    <span>{t.addToCart}</span>
                    <span className="text-turmeric">{formatPrice(unitPrice * quantity)}</span>
                </button>
            </div>
        </form>
    );
}
