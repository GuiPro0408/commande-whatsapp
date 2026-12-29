import { Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FieldError, TextField, clearErrorsOf, dangerButton, focusFirstError, inputClass, saveButton } from '@/components/merchant/fields';
import { MerchantLayout } from '@/components/merchant/layout';
import { MoveButtons } from '@/components/merchant/move-buttons';
import { type OptionGroupDraft, OptionGroupsEditor } from '@/components/merchant/option-groups-editor';
import { PhotoField } from '@/components/merchant/photo-field';

type SavedOption = { id: number; nameFr: string; nameEn: string | null; extraPrice: number };
type SavedProduct = {
    id: number;
    nameFr: string;
    nameEn: string | null;
    descriptionFr: string | null;
    descriptionEn: string | null;
    price: number;
    soldOut: boolean;
    photo: string | null;
    isFirst: boolean;
    isLast: boolean;
    optionGroups: { id: number; nameFr: string; nameEn: string | null; multiple: boolean; options: SavedOption[] }[];
};
type ProductFormProps = { product: SavedProduct | null; categoryId: number | null; categories: { id: number; name: string }[] };

const toDrafts = (product: SavedProduct | null): OptionGroupDraft[] =>
    (product?.optionGroups ?? []).map((group) => ({
        ...group,
        key: String(group.id),
        nameEn: group.nameEn ?? '',
        options: group.options.map((option) => ({ ...option, key: String(option.id), nameEn: option.nameEn ?? '', extraPrice: option.extraPrice ? String(option.extraPrice) : '' })),
    }));

export default function ProductForm({ product, categoryId, categories }: ProductFormProps) {
    const form = useForm({
        categoryId: categoryId ?? categories[0]?.id ?? 0,
        nameFr: product?.nameFr ?? '',
        nameEn: product?.nameEn ?? '',
        descriptionFr: product?.descriptionFr ?? '',
        descriptionEn: product?.descriptionEn ?? '',
        price: product ? String(product.price) : '',
        soldOut: product?.soldOut ?? false,
        photo: null as File | null,
        removePhoto: false,
        optionGroups: toDrafts(product),
    });
    const { data, setData } = form;
    const errors = form.errors as Record<string, string | undefined>;

    const change = <Field extends keyof typeof data>(field: Field, value: (typeof data)[Field]) => {
        setData((current) => ({ ...current, [field]: value }));
        clearErrorsOf(form, field);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (form.processing) {
            return;
        }

        // PHP ne lit pas les fichiers d'une requête PUT : elle part en POST, annoncée comme PUT.
        form.transform((current) => ({ ...current, ...(product && { _method: 'put' }) }));
        form.post(product ? `/gestion/produits/${product.id}` : '/gestion/produits', { onError: focusFirstError });
    };

    const destroy = () => {
        if (product && window.confirm(`Supprimer « ${product.nameFr} » du menu ? Pour une rupture passagère, choisissez plutôt « épuisé ».`)) {
            router.delete(`/gestion/produits/${product.id}`);
        }
    };

    return (
        <MerchantLayout title={product ? 'Modifier' : 'Nouveau produit'} section="/gestion">
            <Link href="/gestion" className="mb-4 inline-flex min-h-12 items-center text-lg font-bold underline underline-offset-4">
                Retour aux produits
            </Link>
            <form onSubmit={submit} noValidate className="space-y-6">
                <PhotoField
                    currentPhoto={product?.photo ?? null}
                    file={data.photo}
                    isRemoved={data.removePhoto}
                    productName={data.nameFr}
                    error={errors.photo}
                    onPick={(photo) => {
                        setData((current) => ({ ...current, photo, removePhoto: false }));
                        form.clearErrors('photo');
                    }}
                    onRemove={() => setData((current) => ({ ...current, photo: null, removePhoto: true }))}
                />

                <TextField id="nameFr" label="Nom" maxLength={80} value={data.nameFr} onChange={(event) => change('nameFr', event.target.value)} error={errors.nameFr} />
                <TextField id="price" label="Prix (Rs)" inputMode="numeric" className="max-w-56" value={data.price} onChange={(event) => change('price', event.target.value)} error={errors.price} />
                <TextField id="descriptionFr" label="Description courte (facultatif)" maxLength={160} value={data.descriptionFr} onChange={(event) => change('descriptionFr', event.target.value)} error={errors.descriptionFr} />

                <div>
                    <label htmlFor="categoryId" className="mb-1.5 block text-lg font-extrabold">
                        Catégorie
                    </label>
                    <select id="categoryId" value={data.categoryId} onChange={(event) => change('categoryId', Number(event.target.value))} className={`${inputClass} h-14`}>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    <FieldError message={errors.categoryId} />
                </div>

                {product && (
                    <div className="flex items-center justify-between gap-4">
                        <p className="text-lg font-extrabold">Place dans la catégorie</p>
                        <MoveButtons url={`/gestion/produits/${product.id}/position`} name={product.nameFr} isFirst={product.isFirst} isLast={product.isLast} />
                    </div>
                )}

                <label className="flex min-h-14 cursor-pointer items-center gap-3 text-lg font-extrabold">
                    <input type="checkbox" checked={data.soldOut} onChange={(event) => change('soldOut', event.target.checked)} className="size-7 accent-chilli" />
                    Épuisé
                </label>

                <section aria-labelledby="titre-anglais" className="space-y-4">
                    <div>
                        <h2 id="titre-anglais" className="text-2xl font-extrabold">
                            En anglais
                        </h2>
                        <p className="mt-1">Facultatif : sans traduction, le menu anglais montre le français.</p>
                    </div>
                    <TextField id="nameEn" lang="en" label="Nom en anglais" maxLength={80} value={data.nameEn} onChange={(event) => change('nameEn', event.target.value)} error={errors.nameEn} />
                    <TextField id="descriptionEn" lang="en" label="Description en anglais" maxLength={160} value={data.descriptionEn} onChange={(event) => change('descriptionEn', event.target.value)} error={errors.descriptionEn} />
                </section>

                <OptionGroupsEditor groups={data.optionGroups} errors={errors} onChange={(optionGroups) => change('optionGroups', optionGroups)} />

                <button type="submit" aria-disabled={form.processing} className={saveButton}>
                    {form.processing ? 'Enregistrement…' : 'Enregistrer'}
                </button>
                {product && (
                    <button type="button" onClick={destroy} className={`${dangerButton} w-full`}>
                        Supprimer ce produit
                    </button>
                )}
            </form>
        </MerchantLayout>
    );
}
