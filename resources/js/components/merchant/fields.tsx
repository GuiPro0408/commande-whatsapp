import type { ComponentProps, ReactNode } from 'react';

export const inputClass = 'w-full rounded-lg border-2 border-petrol bg-white px-4 py-3 text-lg font-semibold placeholder:font-medium placeholder:text-petrol/70 aria-invalid:border-chilli';
export const saveButton = 'min-h-16 w-full rounded-xl bg-petrol px-6 text-xl font-extrabold text-white aria-disabled:opacity-60';
export const outlineButton = 'min-h-12 rounded-lg border-2 border-petrol px-4 text-lg font-bold';
export const dangerButton = 'min-h-12 rounded-lg px-4 text-lg font-bold text-chilli underline underline-offset-4';

type TextFieldProps = ComponentProps<'input'> & { id: string; label: ReactNode; hint?: string; error?: string };

export function TextField({ id, label, hint, error, className = '', ...input }: TextFieldProps) {
    const describedBy = [hint && `${id}-aide`, error && `${id}-erreur`].filter(Boolean).join(' ');

    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-lg font-extrabold">
                {label}
            </label>
            <input id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy || undefined} className={inputClass} {...input} />
            {hint && (
                <p id={`${id}-aide`} className="mt-1.5 leading-snug">
                    {hint}
                </p>
            )}
            <FieldError id={`${id}-erreur`} message={error} />
        </div>
    );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
    return message ? (
        <p id={id} className="mt-1.5 font-bold text-chilli">
            {message}
        </p>
    ) : null;
}

/** Amène à la première erreur après un refus du serveur. */
export function focusFirstError(): void {
    requestAnimationFrame(() => document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus());
}

/** Efface les erreurs d'un champ corrigé, y compris celles de ses éléments (« zones.0.fee »). */
export function clearErrorsOf(form: { errors: object; clearErrors: (...fields: never[]) => unknown }, field: string): void {
    const fields = Object.keys(form.errors).filter((name) => name === field || name.startsWith(`${field}.`));

    if (fields.length > 0) {
        form.clearErrors(...(fields as never[]));
    }
}
