import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { FieldError, TextField, clearErrorsOf, dangerButton, focusFirstError, outlineButton, saveButton } from '@/components/merchant/fields';
import { MerchantLayout } from '@/components/merchant/layout';

type Slot = { weekday: number; opensAt: string; closesAt: string };
type Zone = { id: number; name: string; fee: number };
type SettingsProps = { shop: { name: string; whatsapp: string | null }; slots: Slot[]; zones: Zone[] };

const weekdays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const timeInput = 'h-14 w-full min-w-0 rounded-lg border-2 border-petrol bg-white px-2 text-base font-semibold aria-invalid:border-chilli sm:px-4 sm:text-lg';
const saveOptions = { preserveScroll: true, onError: focusFirstError };

export default function Settings({ shop, slots, zones }: SettingsProps) {
    return (
        <MerchantLayout
            title="Réglages"
            section="/gestion/reglages"
            action={
                <a href="/" className="grid min-h-13 shrink-0 place-items-center rounded-xl border-2 border-petrol px-5 text-lg font-extrabold">
                    Voir le menu
                </a>
            }
        >
            <div className="space-y-12">
                <ShopSettings shop={shop} />
                <HoursSettings slots={slots} />
                <ZonesSettings zones={zones} />
                <Link href="/gestion/deconnexion" method="post" as="button" className={`${dangerButton} w-full`}>
                    Se déconnecter
                </Link>
            </div>
        </MerchantLayout>
    );
}

function Section({ title, processing, onSubmit, children }: { title: string; processing: boolean; onSubmit: () => void; children: ReactNode }) {
    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!processing) {
            onSubmit();
        }
    };

    return (
        <form onSubmit={submit} noValidate>
            <h2 className="mb-4 border-b-4 border-petrol pb-2 text-2xl font-extrabold">{title}</h2>
            {children}
            <button type="submit" aria-disabled={processing} className={`${saveButton} mt-5`}>
                {processing ? 'Enregistrement…' : `Enregistrer : ${title.toLowerCase()}`}
            </button>
        </form>
    );
}

function ShopSettings({ shop }: Pick<SettingsProps, 'shop'>) {
    const toFields = (saved: SettingsProps['shop']) => ({ name: saved.name, whatsapp: saved.whatsapp ? `+${saved.whatsapp}` : '' });
    const form = useForm(toFields(shop));
    // Le numéro revient au format international : le commerçant voit ce qui sera utilisé.
    const save = () => form.put('/gestion/reglages/boutique', { ...saveOptions, onSuccess: (page) => form.setData(toFields((page.props as unknown as SettingsProps).shop)) });

    return (
        <Section title="Boutique" processing={form.processing} onSubmit={save}>
            <div className="space-y-5">
                <TextField id="name" label="Nom" maxLength={40} value={form.data.name} onChange={(event) => {
                        form.setData('name', event.target.value);
                        form.clearErrors('name');
                    }} error={form.errors.name} />
                <TextField
                    id="whatsapp"
                    type="tel"
                    label="Numéro WhatsApp"
                    hint="C’est là que les commandes arrivent. Les clients le voient."
                    placeholder="+230"
                    value={form.data.whatsapp}
                    onChange={(event) => {
                        form.setData('whatsapp', event.target.value);
                        form.clearErrors('whatsapp');
                    }}
                    error={form.errors.whatsapp}
                />
            </div>
        </Section>
    );
}

function HoursSettings({ slots }: Pick<SettingsProps, 'slots'>) {
    const form = useForm({ slots });
    const errors = form.errors as Record<string, string | undefined>;
    const setSlots = (next: Slot[]) => {
        form.setData('slots', next);
        clearErrorsOf(form, 'slots');
    };
    const addSlot = (weekday: number) => {
        const previous = form.data.slots.filter((slot) => slot.weekday < weekday).at(-1);

        setSlots([...form.data.slots, { weekday, opensAt: previous?.opensAt ?? '10:00', closesAt: previous?.closesAt ?? '20:00' }]);
    };

    return (
        <Section title="Horaires" processing={form.processing} onSubmit={() => form.put('/gestion/reglages/horaires', saveOptions)}>
            <p className="leading-snug">En dehors de ces heures, les commandes sont bloquées. Pour fermer après minuit, indiquez par exemple 18:00 à 01:00.</p>
            {weekdays.map((dayName, dayIndex) => {
                const weekday = dayIndex + 1;
                const daySlots = form.data.slots.map((slot, index) => ({ slot, index })).filter(({ slot }) => slot.weekday === weekday);

                return (
                    <fieldset key={dayName} className="min-w-0 border-b-2 border-petrol/20 py-3 sm:flow-root">
                        <legend className="float-left w-full text-lg font-extrabold sm:w-32 sm:pt-2.5">{dayName}</legend>
                        <div className="clear-left sm:clear-none sm:ml-32">
                            {daySlots.length === 0 && <p className="flex min-h-11 items-center text-lg">Fermé</p>}
                            {daySlots.map(({ slot, index }) => {
                                const change = (changes: Partial<Slot>) => setSlots(form.data.slots.map((item, position) => (position === index ? { ...item, ...changes } : item)));
                                const error = errors[`slots.${index}.opensAt`] ?? errors[`slots.${index}.closesAt`];

                                return (
                                    <div key={index} className="mb-2">
                                        <div className="mt-1.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:mt-0">
                                            <input type="time" aria-label={`${dayName}, ouverture`} aria-invalid={error ? true : undefined} value={slot.opensAt} onChange={(event) => change({ opensAt: event.target.value })} className={timeInput} />
                                            <span>à</span>
                                            <input type="time" aria-label={`${dayName}, fermeture`} aria-invalid={error ? true : undefined} value={slot.closesAt} onChange={(event) => change({ closesAt: event.target.value })} className={timeInput} />
                                        </div>
                                        <FieldError message={error} />
                                        <button type="button" className={`${dangerButton} -ml-4`} onClick={() => setSlots(form.data.slots.filter((_, position) => position !== index))}>
                                            Retirer<span className="sr-only"> ces heures, {dayName}</span>
                                        </button>
                                    </div>
                                );
                            })}
                            <button type="button" className={outlineButton} onClick={() => addSlot(weekday)}>
                                {daySlots.length === 0 ? 'Ouvrir' : 'Ajouter un service'}
                                <span className="sr-only">, {dayName}</span>
                            </button>
                        </div>
                    </fieldset>
                );
            })}
        </Section>
    );
}

type ZoneDraft = { key: string; id?: number; name: string; fee: string };

function ZonesSettings({ zones }: Pick<SettingsProps, 'zones'>) {
    const toDrafts = (saved: Zone[]) => saved.map((zone): ZoneDraft => ({ key: String(zone.id), id: zone.id, name: zone.name, fee: String(zone.fee) }));
    const form = useForm({ zones: toDrafts(zones) });
    const errors = form.errors as Record<string, string | undefined>;
    const setZones = (next: ZoneDraft[]) => {
        form.setData('zones', next);
        clearErrorsOf(form, 'zones');
    };
    // Les zones ajoutées reçoivent leur identifiant : les enregistrer encore ne les recrée pas.
    const save = () => form.put('/gestion/reglages/livraison', { ...saveOptions, onSuccess: (page) => setZones(toDrafts((page.props as unknown as SettingsProps).zones)) });

    return (
        <Section title="Livraison" processing={form.processing} onSubmit={save}>
            <p className="leading-snug">Sans zone, vos clients ne peuvent choisir que le retrait.</p>
            <ul>
                {form.data.zones.map((zone, index) => {
                    const change = (changes: Partial<ZoneDraft>) => setZones(form.data.zones.map((item, position) => (position === index ? { ...item, ...changes } : item)));

                    return (
                        <li key={zone.key} className="border-b-2 border-petrol/20 py-4">
                            <div className="grid grid-cols-[1fr_7.5rem] gap-4">
                                <TextField id={`zones.${index}.name`} label="Zone" maxLength={80} value={zone.name} onChange={(event) => change({ name: event.target.value })} error={errors[`zones.${index}.name`]} />
                                <TextField id={`zones.${index}.fee`} label="Frais (Rs)" inputMode="numeric" value={zone.fee} onChange={(event) => change({ fee: event.target.value })} error={errors[`zones.${index}.fee`]} />
                            </div>
                            <FieldError message={errors[`zones.${index}.id`]} />
                            <button type="button" className={`${dangerButton} -ml-4`} onClick={() => setZones(form.data.zones.filter((_, position) => position !== index))}>
                                Retirer {zone.name ? `« ${zone.name} »` : 'cette zone'}
                            </button>
                        </li>
                    );
                })}
            </ul>
            <button type="button" className={`${outlineButton} mt-4`} onClick={() => setZones([...form.data.zones, { key: `nouvelle-${Date.now()}`, name: '', fee: '' }])}>
                Ajouter une zone
            </button>
        </Section>
    );
}
