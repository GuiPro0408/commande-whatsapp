import { router } from '@inertiajs/react';
import { type FormEvent, useCallback, useRef, useState } from 'react';
import { CheckoutFields, type FieldErrors } from '@/components/checkout-fields';
import { MessageView } from '@/components/message-view';
import { Notice, PanelFooter, PanelFrame, primaryButton } from '@/components/panel';
import { QuantityStepper } from '@/components/quantity-stepper';
import { type PricedLine, cartSubtotal, quotePayload } from '@/lib/cart';
import { fetchQuote } from '@/lib/fetch-quote';
import { describeStatus, formatPrice, texts } from '@/lib/i18n';
import { type MorphSources, captureMorph, showCartLines } from '@/lib/morph';
import { type MessageLine, buildMessage } from '@/lib/order-message';
import type { Checkout, DeliveryZone, Locale, Shop } from '@/types';

type CartPanelProps = {
    lines: PricedLine[];
    checkout: Checkout;
    zones: DeliveryZone[];
    shop: Shop;
    locale: Locale;
    hasRemovedItems: boolean;
    onCheckoutChange: (changes: Partial<Checkout>) => void;
    onQuantityChange: (key: string, quantity: number) => void;
    onOrderSent: () => void;
    onClose: () => void;
};

type PreparedMessage = { message: MessageLine[]; priceChanged: boolean; morphSources: MorphSources };

export function CartPanel({ lines, checkout, zones, shop, locale, hasRemovedItems, onCheckoutChange, onQuantityChange, onOrderSent, onClose }: CartPanelProps) {
    const t = texts[locale];
    const formRef = useRef<HTMLFormElement>(null);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [message, setMessage] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [prepared, setPrepared] = useState<PreparedMessage | null>(null);

    const expire = useCallback(() => {
        setPrepared(null);
        setMessage(t.expired);
    }, [t]);

    const zone = checkout.mode === 'delivery' ? zones.find(({ id }) => id === checkout.zoneId) : undefined;
    const subtotal = cartSubtotal(lines);
    const total = subtotal + (zone?.fee ?? 0);
    const hasSoldOut = lines.some(({ product }) => product.soldOut);

    const findErrors = (): FieldErrors => ({
        ...(checkout.mode === 'delivery' && !zone && { zoneId: t.chooseZone }),
        ...(checkout.mode === 'delivery' && !checkout.address.trim() && { address: t.fillAddress }),
        ...(!checkout.name.trim() && { name: t.fillName }),
    });

    const changeCheckout = (changes: Partial<Checkout>) => {
        const changed = Object.keys(changes);
        setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => !changed.includes(field))));
        setMessage(null);
        onCheckoutChange(changes);
    };

    const changeQuantity = (key: string, quantity: number) => {
        setMessage(null);
        onQuantityChange(key, quantity);
    };

    const verify = async (event: FormEvent) => {
        event.preventDefault();

        if (isVerifying) {
            return;
        }

        const found = findErrors();
        const firstInvalid = (['zoneId', 'address', 'name'] as const).find((field) => found[field]);
        setErrors(found);
        setMessage(hasSoldOut ? t.removeSoldOut : null);

        if (firstInvalid) {
            formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
        }

        if (firstInvalid || hasSoldOut) {
            return;
        }

        setIsVerifying(true);

        try {
            const [quote] = await Promise.all([
                fetchQuote(quotePayload(lines.map(({ line }) => line), checkout, locale)),
                formRef.current && showCartLines(formRef.current),
            ]);
            const firstProblem = quote.problems[0];

            if (firstProblem) {
                setMessage(t.problems[firstProblem.code]);

                if (firstProblem.code === 'time_unavailable') {
                    onCheckoutChange({ time: null });
                }
            } else {
                setPrepared({
                    message: buildMessage({ quote, checkout, zoneName: zone?.name, shop, locale }),
                    priceChanged: quote.total !== total,
                    morphSources: formRef.current ? captureMorph(formRef.current) : new Map(),
                });
            }

            // Le menu affiché est en retard sur celui du serveur : on le recharge.
            if (firstProblem || quote.total !== total) {
                router.reload();
            }
        } catch {
            setMessage(t.offline);
        } finally {
            setIsVerifying(false);
        }
    };

    if (prepared) {
        return (
            <MessageView
                lines={prepared.message}
                shop={shop}
                locale={locale}
                notice={prepared.priceChanged ? t.priceChanged : null}
                morphSources={prepared.morphSources}
                onEdit={() => setPrepared(null)}
                onExpire={expire}
                onClearCart={onOrderSent}
                onClose={onClose}
            />
        );
    }

    return (
        <PanelFrame title={t.cart} locale={locale} onClose={onClose}>
            <div role="status" className="px-5 pt-4 empty:hidden">
                {hasRemovedItems && <Notice>{t.removed}</Notice>}
            </div>
            {lines.length === 0 ? (
                <div className="px-5 py-8">
                    <p className="text-xl font-semibold">{t.emptyCart}</p>
                    <button type="button" onClick={onClose} className={`${primaryButton} mt-6`}>
                        {t.backToMenu}
                    </button>
                </div>
            ) : (
                <form ref={formRef} noValidate onSubmit={verify} className="flex min-h-0 flex-1 flex-col">
                    <div data-scroller className="min-h-0 flex-1 scroll-py-4 overflow-y-auto overscroll-contain px-5 pb-6">
                        <ul>
                            {lines.map((line, index) => (
                                <li key={line.key} className="border-b-2 border-white/30 py-4">
                                    <div className="flex justify-between gap-4 text-xl font-extrabold">
                                        <h3 data-morph={`line-${index}`}>{line.product.name}</h3>
                                        {line.product.soldOut ? (
                                            <span className="h-max shrink-0 -rotate-2 rounded-md bg-chilli px-2.5 py-0.5 text-base">{t.soldOut}</span>
                                        ) : (
                                            <span className="shrink-0 tabular-nums">{formatPrice(line.total)}</span>
                                        )}
                                    </div>
                                    {line.options.length > 0 && <p data-morph={`options-${index}`} className="mt-0.5 leading-snug">{line.options.map((option) => option.name).join(', ')}</p>}
                                    <div className="mt-3">
                                        <QuantityStepper
                                            quantity={line.line.quantity}
                                            min={0}
                                            productName={line.product.name}
                                            locale={locale}
                                            onChange={(quantity) => changeQuantity(line.key, quantity)}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {shop.status.open && (
                            <>
                                <CheckoutFields checkout={checkout} zones={zones} slots={shop.slots} errors={errors} locale={locale} onChange={changeCheckout} />
                                <p className="mt-6 leading-snug">{t.privacy}</p>
                            </>
                        )}
                    </div>

                    <PanelFooter>
                        <div role="alert">{message && <Notice>{message}</Notice>}</div>
                        <Totals subtotal={subtotal} deliveryFee={zone?.fee ?? null} total={total} locale={locale} />
                        {shop.status.open ? (
                            <button type="submit" aria-disabled={isVerifying} className={primaryButton}>
                                {isVerifying ? t.verifying : t.verify}
                            </button>
                        ) : (
                            <p className="mt-3 rounded-lg bg-chilli px-4 py-3 text-lg font-bold">{describeStatus(shop.status, locale)}</p>
                        )}
                    </PanelFooter>
                </form>
            )}
        </PanelFrame>
    );
}

function Totals({ subtotal, deliveryFee, total, locale }: { subtotal: number; deliveryFee: number | null; total: number; locale: Locale }) {
    const t = texts[locale];

    return (
        <dl className="tabular-nums">
            {deliveryFee !== null && (
                <>
                    <Amount id="subtotal" label={t.subtotal} value={subtotal} />
                    <Amount id="fee" label={t.deliveryFee} value={deliveryFee} />
                </>
            )}
            <Amount id="total" label={t.total} value={total} strong />
        </dl>
    );
}

function Amount({ id, label, value, strong }: { id: string; label: string; value: number; strong?: boolean }) {
    return (
        <div data-morph={id} className={`flex justify-between gap-4 ${strong ? 'text-2xl font-extrabold' : 'text-lg font-semibold'}`}>
            <dt>{label}</dt>
            <dd>{formatPrice(value)}</dd>
        </div>
    );
}
