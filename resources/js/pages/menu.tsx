import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { CartPanel } from '@/components/cart-panel';
import { CategoryNav, sectionId } from '@/components/category-nav';
import { ProductRow } from '@/components/product-row';
import { ProductSheet } from '@/components/product-sheet';
import { Sheet } from '@/components/sheet';
import { addLine, cartSubtotal, countItems, emptyCheckout, parseCart, parseCheckout, priceLines, setQuantity } from '@/lib/cart';
import { replayEarlyTaps } from '@/lib/early-taps';
import { describeStatus, formatPrice, texts } from '@/lib/i18n';
import { useStoredState } from '@/lib/use-stored-state';
import type { CartLine, Category, Checkout, DeliveryZone, Locale, Product, Shop } from '@/types';

type MenuProps = { locale: Locale; shop: Shop; zones: DeliveryZone[]; menu: Category[] };

const noLines: CartLine[] = [];

export default function Menu({ locale, shop, zones, menu }: MenuProps) {
    const t = texts[locale];
    const [cart, setCart] = useStoredState('commande.panier', noLines, parseCart);
    const [savedCheckout, setCheckout] = useStoredState('commande.client', emptyCheckout, parseCheckout);
    const [pickedProduct, setPickedProduct] = useState<Product | null>(null);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [announcement, setAnnouncement] = useState('');
    const [hasRemovedItems, setHasRemovedItems] = useState(false);
    const lines = useMemo(() => priceLines(cart, menu), [cart, menu]);
    // Le commerçant a pu arrêter la livraison depuis la dernière visite.
    const checkout: Checkout = zones.length > 0 ? savedCheckout : { ...savedCheckout, mode: 'pickup' };
    const itemCount = countItems(lines.map(({ line }) => line));

    // Le menu a changé depuis la dernière visite : on retire ce qui n'existe plus, et on le dit.
    useEffect(() => {
        if (lines.length < cart.length) {
            setCart(lines.map(({ line }) => line));
            setHasRemovedItems(true);
        }
    }, [cart, lines, setCart]);

    // Après les effets d'Inertia, sinon l'ouverture du panier recharge un routeur pas encore prêt.
    useEffect(() => {
        const timer = setTimeout(replayEarlyTaps);

        return () => clearTimeout(timer);
    }, []);

    const add = (line: CartLine, product: Product) => {
        setCart((current) => addLine(current, line));
        setAnnouncement(t.added(product.name));
        setPickedProduct(null);
    };

    const pick = (product: Product) =>
        product.optionGroups.length > 0 ? setPickedProduct(product) : add({ productId: product.id, optionIds: [], quantity: 1 }, product);

    const openCart = () => {
        setIsCartOpen(true);
        setAnnouncement('');
        // La page a pu rester ouverte longtemps : horaires, prix et produits épuisés à jour.
        router.reload();
    };

    const closeCart = () => {
        setIsCartOpen(false);
        setHasRemovedItems(false);
    };

    // Le client garde son prénom et son adresse pour la prochaine fois, pas sa commande.
    const startOver = () => {
        setCart(noLines);
        changeCheckout({ note: '', time: null });
        closeCart();
    };

    const changeCheckout = (changes: Partial<Checkout>) => setCheckout((current) => ({ ...current, ...changes }));
    const other = locale === 'fr' ? { locale: 'en', href: '/' } : { locale: 'fr', href: '/fr' };

    return (
        <>
            <Head title={`${shop.name} · ${t.menu}`}>
                <meta head-key="description" name="description" content={t.pageDescription(shop.name)} />
            </Head>

            <a href="#menu" className="sr-only z-10 rounded-lg bg-white font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-5 focus:py-3">
                {t.skipToMenu}
            </a>

            <div className="lg:grid lg:min-h-dvh lg:grid-cols-[1fr_20rem]">
                <div className="pb-44 lg:pb-16">
                    {shop.demo && (
                        <p className="flex flex-wrap items-baseline justify-center gap-x-1.5 bg-white px-4 py-1.5 text-center text-sm font-semibold">
                            {t.demo}.
                            <a href="https://guillaumejuste.com" target="_blank" rel="noopener" className="py-0.5 underline underline-offset-4">
                                {t.madeBy}
                            </a>
                        </p>
                    )}

                    <header className="px-5 pt-7 lg:px-12 lg:pt-14">
                        <h1 className="origin-bottom-left -rotate-4 font-sign text-[clamp(2.75rem,16.5vw,4.25rem)] leading-[0.85] tracking-[-0.045em] text-balance [text-shadow:3px_3px_0_#fff] lg:text-[7rem] lg:[text-shadow:5px_5px_0_#fff]">
                            {shop.name}
                        </h1>
                        <div className="mt-5 flex items-center justify-between gap-4 lg:mt-9">
                            <p className="flex items-center gap-3 text-[1.1rem] font-bold">
                                <span aria-hidden="true" className={`size-3.5 shrink-0 rounded-full ring-3 ring-white ${shop.status.open ? 'bg-leaf' : 'bg-chilli'}`} />
                                {describeStatus(shop.status, locale)}
                            </p>
                            <a
                                href={other.href}
                                hrefLang={other.locale}
                                lang={other.locale}
                                className="grid h-12 shrink-0 place-items-center rounded-lg border-2 border-petrol px-3 font-bold"
                            >
                                {t.otherLanguage}
                            </a>
                        </div>
                        {!shop.status.open && <p className="mt-4 rounded-lg bg-chilli px-4 py-3 font-semibold text-white">{t.closedNotice}</p>}
                    </header>

                    <main id="menu" tabIndex={-1} className="outline-none lg:px-12">
                        {menu.map((category, index) => (
                            <section key={category.id} id={sectionId(category)} aria-labelledby={`titre-${category.id}`} className="scroll-mt-2 pt-6 lg:pt-12">
                                <h2 id={`titre-${category.id}`} className="border-b-4 border-petrol px-5 pb-2.5 font-sign text-[1.7rem] leading-none tracking-[-0.02em] lg:px-0 lg:text-4xl">
                                    {category.name}
                                </h2>
                                <ul className="lg:grid lg:grid-cols-2 lg:gap-x-10">
                                    {category.products.map((product) => (
                                        <ProductRow
                                            key={product.id}
                                            product={product}
                                            locale={locale}
                                            eager={index === 0}
                                            canOrder={shop.status.open}
                                            quantityInCart={countItems(cart.filter((line) => line.productId === product.id))}
                                            onPick={pick}
                                        />
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </main>

                    {shop.demo && (
                        <footer className="mt-10 px-5 lg:mt-16 lg:px-12">
                            <a
                                href="https://guillaumejuste.com/contact?need=shop"
                                target="_blank"
                                rel="noopener"
                                className="block rounded-xl bg-white px-5 py-4 lg:max-w-md"
                            >
                                <span className="block text-lg leading-snug font-extrabold underline underline-offset-4">{t.wantOne}</span>
                                <span className="mt-1 block text-sm font-semibold">{t.madeBy}, guillaumejuste.com</span>
                            </a>
                        </footer>
                    )}
                </div>

                <aside className="on-petrol fixed inset-x-0 bottom-0 border-t-[6px] border-white bg-petrol pb-[env(safe-area-inset-bottom)] text-white lg:sticky lg:top-0 lg:h-dvh lg:border-t-0 lg:border-l-8 lg:pt-14">
                    <CategoryNav categories={menu} locale={locale} />
                    <div className="px-3.5 pt-0.5 pb-3.5 lg:px-6 lg:pt-8">
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={openCart}
                            className="flex h-16 w-full items-center justify-between gap-3 rounded-xl bg-turmeric px-5 text-xl font-extrabold text-petrol"
                        >
                            <span>
                                {t.cart} · {itemCount || t.empty}
                            </span>
                            {itemCount > 0 && <span className="tabular-nums">{formatPrice(cartSubtotal(lines))}</span>}
                        </button>
                    </div>
                    {hasRemovedItems && <p className="px-5 pb-3.5 font-bold lg:px-6">{t.removed}</p>}
                    <p role="status" className="sr-only">
                        {announcement}
                    </p>
                </aside>
            </div>

            <Sheet isOpen={pickedProduct !== null} onClose={() => setPickedProduct(null)} labelledBy="titre-produit" className="sheet-product">
                {pickedProduct && (
                    <ProductSheet product={pickedProduct} locale={locale} onAdd={(line) => add(line, pickedProduct)} onClose={() => setPickedProduct(null)} />
                )}
            </Sheet>

            <Sheet isOpen={isCartOpen} onClose={closeCart} labelledBy="titre-panier" className="sheet-cart on-petrol">
                <CartPanel
                    lines={lines}
                    checkout={checkout}
                    zones={zones}
                    shop={shop}
                    locale={locale}
                    onCheckoutChange={changeCheckout}
                    onQuantityChange={(key, quantity) => setCart((current) => setQuantity(current, key, quantity))}
                    hasRemovedItems={hasRemovedItems}
                    onOrderSent={startOver}
                    onClose={closeCart}
                />
            </Sheet>
        </>
    );
}
