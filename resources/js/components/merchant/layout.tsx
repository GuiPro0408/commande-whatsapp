import { Head, Link, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useState } from 'react';

const sections = [
    { href: '/gestion', label: 'Produits' },
    { href: '/gestion/categories', label: 'Catégories' },
    { href: '/gestion/reglages', label: 'Réglages' },
];

type MerchantLayoutProps = { title: string; section: '/gestion' | '/gestion/categories' | '/gestion/reglages'; action?: ReactNode; children: ReactNode };

/** Même mur en deux bandes que le menu public, sur fond blanc pour travailler. */
export function MerchantLayout({ title, section, action, children }: MerchantLayoutProps) {
    return (
        <>
            <Head title={title} />
            <div className="min-h-dvh bg-white lg:grid lg:grid-cols-[1fr_20rem]">
                <div className="pb-28 lg:pb-16">
                    <header className="flex min-h-20 flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-turmeric px-5 py-3 lg:px-12">
                        <h1 className="font-sign text-[1.9rem] leading-none tracking-[-0.02em] text-balance">{title}</h1>
                        {action}
                    </header>
                    <main className="mx-auto max-w-3xl px-5 pt-5 lg:px-12">
                        {children}
                    </main>
                    <FlashMessage />
                </div>

                <nav aria-label="Gestion" className="on-petrol fixed inset-x-0 bottom-0 z-10 bg-petrol pb-[env(safe-area-inset-bottom)] text-white lg:sticky lg:top-0 lg:h-dvh lg:pt-14">
                    <ul className="flex lg:flex-col">
                        {sections.map(({ href, label }) => (
                            <li key={href} className="flex-1 lg:flex-none">
                                <Link
                                    href={href}
                                    aria-current={href === section ? 'page' : undefined}
                                    className="flex h-16 items-center justify-center border-t-[5px] border-transparent px-1 pb-1 text-[1.05rem] font-bold -outline-offset-6 aria-[current]:border-turmeric aria-[current]:text-turmeric lg:justify-start lg:border-t-0 lg:border-l-8 lg:px-8 lg:pb-0 lg:text-xl"
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </>
    );
}

const SUCCESS_VISIBLE_MS = 4000;

/** Au-dessus de la barre du bas : visible où que l'on soit dans la page. Une erreur reste affichée. */
function FlashMessage() {
    const flash = usePage().flash as { success?: string; error?: string };
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        setIsVisible(true);

        if (flash.success) {
            const timer = setTimeout(() => setIsVisible(false), SUCCESS_VISIBLE_MS);

            return () => clearTimeout(timer);
        }
    }, [flash]);

    const box = 'pointer-events-auto mx-auto max-w-2xl rounded-lg px-4 py-3 text-lg font-bold text-white';

    return (
        <div className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 lg:right-84 lg:bottom-6">
            <div role="status">{isVisible && flash.success && <p className={`${box} bg-leaf`}>{flash.success}</p>}</div>
            <div role="alert">{isVisible && flash.error && <p className={`${box} bg-chilli`}>{flash.error}</p>}</div>
        </div>
    );
}
