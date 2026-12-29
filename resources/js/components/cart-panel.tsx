import { router } from '@inertiajs/react';
import { type FormEvent, type ReactNode, useRef, useState } from 'react';
import { CheckoutFields, type FieldErrors } from '@/components/checkout-fields';
import { Icon } from '@/components/icon';
import { QuantityStepper } from '@/components/quantity-stepper';
import { type PricedLine, cartSubtotal, quotePayload } from '@/lib/cart';
import { fetchQuote } from '@/lib/fetch-quote';
import { describeStatus, formatPrice, formatTime, texts } from '@/lib/i18n';
import type { Checkout, DeliveryZone, Locale, Quote, Shop } from '@/types';

type CartPanelProps = {
    lines: PricedLine[];
    checkout: Checkout;
    zones: DeliveryZone[];
    shop: Shop;
    locale: Locale;
    hasRemovedItems: boolean;
    onCheckoutChange: (changes: Partial<Checkout>) => void;
    onQuantityChange: (key: string, quantity: number) => void;
    onClose: () => void;
};

export function CartPanel({ lines, checkout, zones, shop, locale, hasRemovedItems, onCheckoutChange, onQuantityChange, onClose }: CartPanelProps) {
    const t = texts[locale];
    const formRef = useRef<HTMLFormElement>(null);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [message, setMessage] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [verified, setVerified] = useState<{ quote: Quote; priceChanged: boolean } | null>(null);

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
            const quote = await fetchQuote(quotePayload(lines.map(({ line }) => line), checkout, locale));
            const firstProblem = quote.problems[0];

            if (firstProblem) {
                setMessage(t.problems[firstProblem.code]);

                if (firstProblem.code === 'time_unavailable') {
                    onCheckoutChange({ time: null });
                }
            } else {
                setVerified({ quote, priceChanged: quote.total !== total });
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

    if (verified) {
        return (
            <PanelFrame title={t.verified} locale={locale} onClose={onClose}>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
                    <VerifiedOrder quote={verified.quote} checkout={checkout} zoneName={zone?.name} locale={locale} />
                    {verified.priceChanged && <Notice>{t.priceChanged}</Notice>}
                    <p className="mt-5 leading-snug">{t.notSent}</p>
                </div>
                <PanelFooter>
                    <button type="button" autoFocus onClick={() => setVerified(null)} className={footerButton}>
                        {t.edit}
                    </button>
                </PanelFooter>
            </PanelFrame>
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
                    <button type="button" onClick={onClose} className={`${footerButton} mt-6`}>
                        {t.backToMenu}
                    </button>
                </div>
            ) : (
                <form ref={formRef} noValidate onSubmit={verify} className="flex min-h-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
                        <ul>
                            {lines.map((line) => (
                                <li key={line.key} className="border-b-2 border-white/30 py-4">
                                    <div className="flex justify-between gap-4 text-xl font-extrabold">
                                        <h3>{line.product.name}</h3>
                                        {line.product.soldOut ? (
                                            <span className="h-max shrink-0 -rotate-2 rounded-md bg-chilli px-2.5 py-0.5 text-base">{t.soldOut}</span>
                                        ) : (
                                            <span className="shrink-0 tabular-nums">{formatPrice(line.total)}</span>
                                        )}
                                    </div>
                                    {line.options.length > 0 && <p className="mt-0.5 leading-snug">{line.options.map((option) => option.name).join(', ')}</p>}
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
                            <button type="submit" aria-disabled={isVerifying} className={footerButton}>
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

const footerButton = 'mt-3 block min-h-16 w-full rounded-xl bg-turmeric px-4 text-xl font-extrabold text-petrol';

function PanelFrame({ title, locale, onClose, children }: { title: string; locale: Locale; onClose: () => void; children: ReactNode }) {
    return (
        <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b-4 border-white py-3 pr-3 pl-5">
                <h2 id="titre-panier" className="font-sign text-[1.7rem] leading-none tracking-[-0.02em] text-turmeric">
                    {title}
                </h2>
                <button type="button" onClick={onClose} aria-label={texts[locale].close} className="grid size-12 place-items-center rounded-full">
                    <Icon name="close" />
                </button>
            </div>
            {children}
        </div>
    );
}

function PanelFooter({ children }: { children: ReactNode }) {
    return <div className="border-t-4 border-white px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>;
}

function Notice({ children }: { children: ReactNode }) {
    return <p className="mt-1 mb-3 rounded-lg bg-white px-4 py-3 font-bold text-chilli">{children}</p>;
}

function Totals({ subtotal, deliveryFee, total, locale }: { subtotal: number; deliveryFee: number | null; total: number; locale: Locale }) {
    const t = texts[locale];

    return (
        <dl className="tabular-nums">
            {deliveryFee !== null && (
                <>
                    <Amount label={t.subtotal} value={subtotal} />
                    <Amount label={t.deliveryFee} value={deliveryFee} />
                </>
            )}
            <Amount label={t.total} value={total} strong />
        </dl>
    );
}

function Amount({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
    return (
        <div className={`flex justify-between gap-4 ${strong ? 'text-2xl font-extrabold' : 'text-lg font-semibold'}`}>
            <dt>{label}</dt>
            <dd>{formatPrice(value)}</dd>
        </div>
    );
}

function VerifiedOrder({ quote, checkout, zoneName, locale }: { quote: Quote; checkout: Checkout; zoneName?: string; locale: Locale }) {
    const t = texts[locale];
    const isDelivery = checkout.mode === 'delivery';
    const details = [
        [t.firstName, checkout.name],
        [isDelivery ? t.delivery : t.pickup, checkout.time ? formatTime(checkout.time, locale) : t.asSoonAsPossible],
        ...(isDelivery ? [[t.zone, zoneName], [t.address, checkout.address]] : []),
        ...(checkout.note.trim() ? [[t.note, checkout.note]] : []),
    ];

    return (
        <>
            <ul className="border-b-2 border-white/30 py-4">
                {quote.lines.map((line, index) => (
                    <li key={index} className="flex justify-between gap-4 py-1.5 text-lg">
                        <span>
                            <strong className="font-extrabold">
                                {line.quantity} × {line.name}
                            </strong>
                            {line.options.length > 0 && <span className="block leading-snug">{line.options.join(', ')}</span>}
                        </span>
                        <span className="shrink-0 font-extrabold tabular-nums">{formatPrice(line.total)}</span>
                    </li>
                ))}
            </ul>
            <div className="border-b-2 border-white/30 py-4">
                <Totals subtotal={quote.subtotal} deliveryFee={isDelivery ? quote.deliveryFee : null} total={quote.total} locale={locale} />
            </div>
            <dl className="space-y-3 py-4 text-lg">
                {details.map(([label, value]) => (
                    <div key={label}>
                        <dt className="leading-snug">{label}</dt>
                        <dd className="font-extrabold wrap-anywhere whitespace-pre-line">{value}</dd>
                    </div>
                ))}
            </dl>
        </>
    );
}
