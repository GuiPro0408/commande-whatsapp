import type { ReactNode } from 'react';
import { formatPrice, formatTime, texts } from '@/lib/i18n';
import type { Checkout, DeliveryZone, Locale, Mode } from '@/types';

export type FieldErrors = Partial<Record<'zoneId' | 'address' | 'name', string>>;

type CheckoutFieldsProps = {
    checkout: Checkout;
    zones: DeliveryZone[];
    slots: string[];
    errors: FieldErrors;
    locale: Locale;
    onChange: (changes: Partial<Checkout>) => void;
};

const input = 'w-full rounded-lg border-2 border-white bg-white px-4 py-3 text-lg font-semibold text-petrol placeholder:font-medium placeholder:text-petrol/70 aria-invalid:border-turmeric';

export function CheckoutFields({ checkout, zones, slots, errors, locale, onChange }: CheckoutFieldsProps) {
    const t = texts[locale];
    const modes: Mode[] = zones.length > 0 ? ['pickup', 'delivery'] : ['pickup'];

    return (
        <div className="space-y-6 pt-7">
            <fieldset>
                <legend className="mb-2 text-lg font-extrabold">{t.mode}</legend>
                <div className="flex gap-3">
                    {modes.map((mode) => (
                        <Choice key={mode} name="mode" checked={checkout.mode === mode} onSelect={() => onChange({ mode })}>
                            {t[mode]}
                        </Choice>
                    ))}
                </div>
            </fieldset>

            {checkout.mode === 'delivery' && (
                <>
                    <fieldset aria-describedby={errors.zoneId ? 'erreur-zoneId' : undefined}>
                        <legend className="mb-2 text-lg font-extrabold">{t.zone}</legend>
                        <div className="space-y-3">
                            {zones.map((zone) => (
                                <Choice key={zone.id} name="zoneId" checked={checkout.zoneId === zone.id} onSelect={() => onChange({ zoneId: zone.id })}>
                                    <span className="flex-1 text-left">{zone.name}</span>
                                    <span>{formatPrice(zone.fee)}</span>
                                </Choice>
                            ))}
                        </div>
                        <FieldError name="zoneId" errors={errors} />
                    </fieldset>
                    <Field name="address" label={t.address} errors={errors}>
                        <textarea
                            id="address"
                            name="address"
                            rows={2}
                            maxLength={300}
                            autoComplete="street-address"
                            placeholder={t.addressHint}
                            value={checkout.address}
                            onChange={(event) => onChange({ address: event.target.value })}
                            aria-invalid={errors.address ? true : undefined}
                            aria-describedby={errors.address ? 'erreur-address' : undefined}
                            className={input}
                        />
                    </Field>
                </>
            )}

            <Field name="time" label={t.time} errors={errors}>
                <select id="time" name="time" value={checkout.time ?? ''} onChange={(event) => onChange({ time: event.target.value || null })} className={`${input} h-14`}>
                    <option value="">{t.asSoonAsPossible}</option>
                    {slots.map((slot) => (
                        <option key={slot} value={slot}>
                            {formatTime(slot, locale)}
                        </option>
                    ))}
                </select>
            </Field>

            <Field name="name" label={t.firstName} errors={errors}>
                <input
                    id="name"
                    name="name"
                    maxLength={60}
                    autoComplete="given-name"
                    value={checkout.name}
                    onChange={(event) => onChange({ name: event.target.value })}
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? 'erreur-name' : undefined}
                    className={input}
                />
            </Field>

            <Field name="note" label={`${t.note} ${t.optional}`} errors={errors}>
                <textarea
                    id="note"
                    name="note"
                    rows={2}
                    maxLength={300}
                    placeholder={t.noteHint}
                    value={checkout.note}
                    onChange={(event) => onChange({ note: event.target.value })}
                    className={input}
                />
            </Field>
        </div>
    );
}

function Choice({ name, checked, onSelect, children }: { name: string; checked: boolean; onSelect: () => void; children: ReactNode }) {
    return (
        <label className="relative flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-white px-4 py-2 text-lg font-bold has-checked:border-turmeric has-checked:bg-turmeric has-checked:text-petrol has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-white">
            <input type="radio" name={name} checked={checked} onChange={onSelect} className="absolute inset-0 cursor-pointer opacity-0" />
            {children}
        </label>
    );
}

function Field({ name, label, errors, children }: { name: string; label: string; errors: FieldErrors; children: ReactNode }) {
    return (
        <div>
            <label htmlFor={name} className="mb-2 block text-lg font-extrabold">
                {label}
            </label>
            {children}
            <FieldError name={name} errors={errors} />
        </div>
    );
}

function FieldError({ name, errors }: { name: string; errors: FieldErrors }) {
    const message = errors[name as keyof FieldErrors];

    return message ? (
        <p id={`erreur-${name}`} className="mt-2 font-bold text-turmeric">
            {message}
        </p>
    ) : null;
}
