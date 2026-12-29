import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { TextField, dangerButton, focusFirstError, outlineButton, saveButton } from '@/components/merchant/fields';
import { MerchantLayout } from '@/components/merchant/layout';
import { MoveButtons } from '@/components/merchant/move-buttons';

type CategoryRow = { id: number; nameFr: string; nameEn: string | null; productCount: number };

export default function Categories({ categories }: { categories: CategoryRow[] }) {
    const [editedId, setEditedId] = useState<number | null>(null);

    const destroy = (category: CategoryRow) => {
        if (window.confirm(`Supprimer la catégorie « ${category.nameFr} » ?`)) {
            router.delete(`/gestion/categories/${category.id}`, { preserveScroll: true });
        }
    };

    return (
        <MerchantLayout title="Catégories" section="/gestion/categories">
            <p className="text-lg leading-snug">Elles s’affichent dans cet ordre sur le menu. Une catégorie sans produit reste cachée.</p>
            <ul className="mt-3">
                {categories.map((category, index) => (
                    <li key={category.id} className="border-b-2 border-petrol/20 py-4">
                        {editedId === category.id ? (
                            <CategoryForm category={category} onDone={() => setEditedId(null)} />
                        ) : (
                            <>
                                <div className="flex items-center justify-between gap-4">
                                    <div className="min-w-0">
                                        <h2 className="text-xl leading-tight font-extrabold">{category.nameFr}</h2>
                                        <p className="mt-0.5">
                                            {category.nameEn ? `${category.nameEn}, ` : ''}
                                            {category.productCount} {category.productCount > 1 ? 'produits' : 'produit'}
                                        </p>
                                    </div>
                                    <MoveButtons url={`/gestion/categories/${category.id}/position`} name={category.nameFr} isFirst={index === 0} isLast={index === categories.length - 1} />
                                </div>
                                <div className="mt-2 flex items-center gap-2">
                                    <button type="button" className={outlineButton} onClick={() => setEditedId(category.id)}>
                                        Renommer<span className="sr-only"> {category.nameFr}</span>
                                    </button>
                                    {category.productCount === 0 && (
                                        <button type="button" className={dangerButton} onClick={() => destroy(category)}>
                                            Supprimer<span className="sr-only"> {category.nameFr}</span>
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            <h2 className="mt-9 mb-3 text-2xl font-extrabold">Ajouter une catégorie</h2>
            <CategoryForm />
        </MerchantLayout>
    );
}

function CategoryForm({ category, onDone }: { category?: CategoryRow; onDone?: () => void }) {
    const form = useForm({ nameFr: category?.nameFr ?? '', nameEn: category?.nameEn ?? '' });
    const prefix = category ? `categorie-${category.id}` : 'nouvelle';

    const change = (field: 'nameFr' | 'nameEn', value: string) => {
        form.setData(field, value);
        form.clearErrors(field);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onError: focusFirstError,
            onSuccess: () => {
                form.reset();
                onDone?.();
            },
        };

        if (category) {
            form.put(`/gestion/categories/${category.id}`, options);
        } else {
            form.post('/gestion/categories', options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField id={`${prefix}-fr`} label="Nom" maxLength={40} value={form.data.nameFr} onChange={(event) => change('nameFr', event.target.value)} error={form.errors.nameFr} />
                <TextField id={`${prefix}-en`} label="En anglais (facultatif)" maxLength={40} value={form.data.nameEn} onChange={(event) => change('nameEn', event.target.value)} error={form.errors.nameEn} />
            </div>
            <div className="flex gap-3">
                <button type="submit" aria-disabled={form.processing} className={saveButton}>
                    {category ? 'Enregistrer' : 'Ajouter'}
                </button>
                {onDone && (
                    <button type="button" onClick={onDone} className={outlineButton}>
                        Annuler
                    </button>
                )}
            </div>
        </form>
    );
}
