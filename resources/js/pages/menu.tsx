import { Head } from '@inertiajs/react';
import { CategoryNav, sectionId } from '@/components/category-nav';
import { ProductRow } from '@/components/product-row';
import { describeStatus, texts } from '@/lib/i18n';
import type { Category, Locale, Shop } from '@/types';

export default function Menu({ locale, shop, menu }: { locale: Locale; shop: Shop; menu: Category[] }) {
    const t = texts[locale];
    const other = locale === 'fr' ? { locale: 'en', href: '/en' } : { locale: 'fr', href: '/' };

    return (
        <>
            <Head title={`${shop.name} · ${t.menu}`}>
                <meta head-key="description" name="description" content={t.pageDescription(shop.name)} />
            </Head>

            <a href="#menu" className="sr-only z-10 rounded-lg bg-white font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-5 focus:py-3">
                {t.skipToMenu}
            </a>

            <div className="lg:grid lg:min-h-dvh lg:grid-cols-[1fr_20rem]">
                <div className="pb-24 lg:pb-16">
                    {shop.demo && <p className="bg-white px-4 py-1.5 text-center text-sm font-semibold">{t.demo}</p>}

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
                                        <ProductRow key={product.id} product={product} locale={locale} eager={index === 0} />
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </main>
                </div>

                <aside className="on-petrol fixed inset-x-0 bottom-0 border-t-[6px] border-white bg-petrol pb-[env(safe-area-inset-bottom)] text-white lg:sticky lg:top-0 lg:h-dvh lg:border-t-0 lg:border-l-8 lg:pt-14">
                    <CategoryNav categories={menu} locale={locale} />
                </aside>
            </div>
        </>
    );
}
