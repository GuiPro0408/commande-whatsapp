import { FieldError, TextField, dangerButton, outlineButton } from '@/components/merchant/fields';

/** `key` n'existe que dans le formulaire ; `id` manque tant que l'élément n'est pas enregistré. */
export type OptionDraft = { key: string; id?: number; nameFr: string; nameEn: string; extraPrice: string };
export type OptionGroupDraft = { key: string; id?: number; nameFr: string; nameEn: string; multiple: boolean; options: OptionDraft[] };

let nextKey = 0;
const newKey = () => `nouveau-${nextKey++}`;
const emptyOption = (): OptionDraft => ({ key: newKey(), nameFr: '', nameEn: '', extraPrice: '' });
const emptyGroup = (): OptionGroupDraft => ({ key: newKey(), nameFr: '', nameEn: '', multiple: false, options: [emptyOption(), emptyOption()] });

const replaceAt = <T,>(list: T[], index: number, changes: Partial<T>): T[] => list.map((item, position) => (position === index ? { ...item, ...changes } : item));
const removeAt = <T,>(list: T[], index: number): T[] => list.filter((_, position) => position !== index);

type EditorProps = { groups: OptionGroupDraft[]; errors: Record<string, string | undefined>; onChange: (groups: OptionGroupDraft[]) => void };

export function OptionGroupsEditor({ groups, errors, onChange }: EditorProps) {
    return (
        <section aria-labelledby="titre-options">
            <h2 id="titre-options" className="text-2xl font-extrabold">
                Options
            </h2>
            <p className="mt-1 leading-snug">Par exemple une taille à choisir, ou des suppléments. Laissez vide si le produit n’en a pas.</p>

            {groups.map((group, groupIndex) => {
                const path = `optionGroups.${groupIndex}`;
                const update = (changes: Partial<OptionGroupDraft>) => onChange(replaceAt(groups, groupIndex, changes));

                return (
                    <fieldset key={group.key} className="mt-5 rounded-xl border-2 border-petrol p-4">
                        <legend className="px-2 text-lg font-extrabold">{group.nameFr || `Liste ${groupIndex + 1}`}</legend>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <TextField id={`${path}.nameFr`} label="Nom de la liste" placeholder="Taille" maxLength={60} value={group.nameFr} onChange={(event) => update({ nameFr: event.target.value })} error={errors[`${path}.nameFr`]} />
                            <TextField id={`${path}.nameEn`} label="En anglais (facultatif)" placeholder="Size" maxLength={60} value={group.nameEn} onChange={(event) => update({ nameEn: event.target.value })} error={errors[`${path}.nameEn`]} />
                        </div>
                        <FieldError message={errors[`${path}.id`]} />

                        <div className="mt-3">
                            {[
                                { multiple: false, label: 'Le client doit en choisir un' },
                                { multiple: true, label: 'Le client en prend autant qu’il veut' },
                            ].map((choice) => (
                                <label key={choice.label} className="flex min-h-12 cursor-pointer items-center gap-3 text-lg font-semibold">
                                    <input type="radio" name={`${path}.multiple`} checked={group.multiple === choice.multiple} onChange={() => update({ multiple: choice.multiple })} className="size-6 shrink-0 accent-petrol" />
                                    {choice.label}
                                </label>
                            ))}
                        </div>

                        <ul>
                            {group.options.map((option, optionIndex) => {
                                const optionPath = `${path}.options.${optionIndex}`;
                                const updateOption = (changes: Partial<OptionDraft>) => update({ options: replaceAt(group.options, optionIndex, changes) });

                                return (
                                    <li key={option.key} className="mt-3 border-t-2 border-petrol/20 pt-4">
                                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1fr_1fr_9rem]">
                                            <TextField id={`${optionPath}.nameFr`} className="col-span-2 sm:col-span-1" label={`Choix ${optionIndex + 1}`} maxLength={60} value={option.nameFr} onChange={(event) => updateOption({ nameFr: event.target.value })} error={errors[`${optionPath}.nameFr`]} />
                                            <TextField id={`${optionPath}.nameEn`} label="En anglais" maxLength={60} value={option.nameEn} onChange={(event) => updateOption({ nameEn: event.target.value })} error={errors[`${optionPath}.nameEn`]} />
                                            <TextField id={`${optionPath}.extraPrice`} label="En plus (Rs)" inputMode="numeric" placeholder="0" value={option.extraPrice} onChange={(event) => updateOption({ extraPrice: event.target.value })} error={errors[`${optionPath}.extraPrice`]} />
                                        </div>
                                        <FieldError message={errors[`${optionPath}.id`]} />
                                        {group.options.length > 1 && (
                                            <button type="button" className={`${dangerButton} -ml-4`} onClick={() => update({ options: removeAt(group.options, optionIndex) })}>
                                                Retirer {option.nameFr ? `« ${option.nameFr} »` : `le choix ${optionIndex + 1}`}
                                            </button>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        <FieldError message={errors[`${path}.options`]} />

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <button type="button" className={outlineButton} onClick={() => update({ options: [...group.options, emptyOption()] })}>
                                Ajouter un choix
                            </button>
                            <button type="button" className={dangerButton} onClick={() => onChange(removeAt(groups, groupIndex))}>
                                Retirer la liste
                            </button>
                        </div>
                    </fieldset>
                );
            })}

            <button type="button" className={`${outlineButton} mt-5`} onClick={() => onChange([...groups, emptyGroup()])}>
                Ajouter une liste d’options
            </button>
            <FieldError message={errors.optionGroups} />
        </section>
    );
}
