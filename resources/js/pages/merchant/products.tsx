import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { MerchantLayout } from '@/components/merchant/layout';
import { Plate } from '@/components/plate';
import { formatPrice } from '@/lib/i18n';

type ProductSummary = { id: number; name: string; startingPrice: number; priceVaries: boolean; photo: string | null; soldOut: boolean };
type CategorySummary = { id: number; name: string; products: ProductSummary[] };
type ProductsProps = { categories: CategorySummary[] };

export default function Products({ categories }: ProductsProps) {
    const [failedProduct, setFailedProduct] = useState<string | null>(null);

    /** L'écran change tout de suite ; si l'envoi échoue, il revient en arrière et le dit. */
    const setSoldOut = (product: ProductSummary, soldOut: boolean) => {
        const fail = () => setFailedProduct(product.name);
        setFailedProduct(null);

        router
            .optimistic<ProductsProps>((props) => ({
                categories: props.categories.map((category) => ({
                    ...category,
                    products: category.products.map((item) => (item.id === product.id ? { ...item, soldOut } : item)),
                })),
            }))
            .patch(`/gestion/produits/${product.id}/disponibilite`, { soldOut }, { preserveScroll: true, onError: fail, onNetworkError: fail, onHttpException: fail });
    };

    return (
        <MerchantLayout
            title="Produits"
            section="/gestion"
            action={
                categories.length > 0 && (
                    <Link href="/gestion/produits/nouveau" className="grid min-h-13 shrink-0 place-items-center rounded-xl bg-petrol px-5 text-lg font-extrabold text-white">
                        Ajouter
                    </Link>
                )
            }
        >
            <div role="alert">
                {failedProduct && (
                    <p className="mb-5 rounded-lg bg-chilli px-4 py-3 text-lg font-bold text-white">
                        Le changement de « {failedProduct} » n’est pas enregistré. Vérifiez la connexion, puis réessayez.
                    </p>
                )}
            </div>

            {categories.length === 0 && (
                <p className="text-lg">
                    Commencez par{' '}
                    <Link href="/gestion/categories" className="font-bold underline underline-offset-4">
                        créer une catégorie
                    </Link>
                    , par exemple « Salé ».
                </p>
            )}

            {categories.map((category) => (
                <section key={category.id} aria-labelledby={`titre-${category.id}`} className="mb-9">
                    <h2 id={`titre-${category.id}`} className="border-b-4 border-petrol pb-2 text-2xl font-extrabold">
                        {category.name}
                    </h2>
                    <ul>
                        {category.products.map((product) => (
                            <li key={product.id} className="flex items-center gap-3 border-b-2 border-petrol/20 py-2.5">
                                <Link href={`/gestion/produits/${product.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                                    <Plate photo={product.photo} name={product.name} dimmed={product.soldOut} eager={false} size="small" />
                                    <span className="min-w-0">
                                        <span className="block text-lg leading-tight font-extrabold underline decoration-2 underline-offset-4">{product.name}</span>
                                        <span className="mt-1 block font-semibold">
                                            {product.priceVaries && 'dès '}
                                            {formatPrice(product.startingPrice)}
                                        </span>
                                    </span>
                                </Link>
                                <button
                                    type="button"
                                    aria-label={`${product.name} : ${product.soldOut ? 'épuisé. Remettre en vente' : 'disponible. Marquer épuisé'}`}
                                    data-sold-out={product.soldOut || undefined}
                                    onClick={() => setSoldOut(product, !product.soldOut)}
                                    className="min-h-14 w-30 shrink-0 rounded-xl border-2 border-leaf text-[1.05rem] font-extrabold text-leaf data-sold-out:border-chilli data-sold-out:bg-chilli data-sold-out:text-white"
                                >
                                    {product.soldOut ? 'Épuisé' : 'Disponible'}
                                </button>
                            </li>
                        ))}
                    </ul>
                    <Link href={`/gestion/produits/nouveau?categorie=${category.id}`} className="mt-1 inline-flex min-h-12 items-center text-lg font-bold underline underline-offset-4">
                        Ajouter dans {category.name}
                    </Link>
                </section>
            ))}
        </MerchantLayout>
    );
}
